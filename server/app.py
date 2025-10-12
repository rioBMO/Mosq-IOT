"""
MosQ IoT Inference Server
Flask application for mosquito classification using TensorFlow Lite
Receives images from ESP32-CAM, classifies using ML model, stores results in Firebase
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
from werkzeug.utils import secure_filename
import os
import time
import logging
from datetime import datetime
from dotenv import load_dotenv
import numpy as np
from PIL import Image
import tensorflow as tf
import firebase_admin
from firebase_admin import credentials, db
import traceback

# Load environment variables
load_dotenv()

# Initialize Flask app
app = Flask(__name__)
CORS(app)

# Configuration
app.config['MAX_CONTENT_LENGTH'] = int(os.getenv('MAX_UPLOAD_SIZE', 5242880))  # 5MB default
app.config['UPLOAD_FOLDER'] = os.getenv('UPLOAD_FOLDER', 'uploads')
app.config['MODEL_PATH'] = os.getenv('MODEL_PATH', 'models/mosquito_classifier.tflite')
app.config['API_KEY'] = os.getenv('API_KEY', 'mosq-iot-secure-key-2024')
app.config['IMAGE_SIZE'] = int(os.getenv('IMAGE_SIZE', 224))
app.config['CONFIDENCE_THRESHOLD'] = float(os.getenv('CONFIDENCE_THRESHOLD', 0.5))

# Ensure directories exist
os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)
os.makedirs('logs', exist_ok=True)

# Setup logging
logging.basicConfig(
    level=getattr(logging, os.getenv('LOG_LEVEL', 'INFO')),
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler(os.getenv('LOG_FILE', 'logs/server.log')),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger(__name__)

# Global variables
tflite_interpreter = None
firebase_initialized = False
classification_stats = {
    'total': 0,
    'dbd': 0,
    'non_dbd': 0,
    'errors': 0
}


def initialize_firebase():
    """Initialize Firebase Admin SDK"""
    global firebase_initialized
    
    try:
        creds_path = os.getenv('FIREBASE_CRED_PATH', 'service-account-key.json')
        database_url = os.getenv('FIREBASE_DB_URL')
        
        if not os.path.exists(creds_path):
            logger.warning(f"Firebase credentials not found at {creds_path}")
            logger.warning("Firebase integration will be disabled")
            return False
        
        if not database_url:
            logger.warning("FIREBASE_DB_URL not set in environment")
            logger.warning("Firebase integration will be disabled")
            return False
        
        # Initialize Firebase
        cred = credentials.Certificate(creds_path)
        firebase_admin.initialize_app(cred, {
            'databaseURL': database_url
        })
        
        # Test connection
        ref = db.reference('/')
        ref.child('_server_status').set({
            'online': True,
            'timestamp': int(time.time() * 1000)
        })
        
        firebase_initialized = True
        logger.info("[OK] Firebase initialized successfully")
        logger.info(f"   Database URL: {database_url}")
        return True
        
    except Exception as e:
        logger.error(f"[ERROR] Firebase initialization failed: {e}")
        logger.warning("Server will continue without Firebase integration")
        return False


def load_tflite_model():
    """Load TensorFlow Lite model"""
    global tflite_interpreter
    
    try:
        model_path = app.config['MODEL_PATH']
        
        if not os.path.exists(model_path):
            logger.error(f"[ERROR] Model file not found: {model_path}")
            logger.error("Please run convert_model.py first to convert your Keras model")
            return False
        
        # Load TFLite model
        tflite_interpreter = tf.lite.Interpreter(model_path=model_path)
        tflite_interpreter.allocate_tensors()
        
        # Get model details
        input_details = tflite_interpreter.get_input_details()
        output_details = tflite_interpreter.get_output_details()
        
        logger.info("[OK] TFLite model loaded successfully")
        logger.info(f"   Model path: {model_path}")
        logger.info(f"   Input shape: {input_details[0]['shape']}")
        logger.info(f"   Output shape: {output_details[0]['shape']}")
        
        return True
        
    except Exception as e:
        logger.error(f"[ERROR] Failed to load TFLite model: {e}")
        return False


def verify_api_key():
    """Verify API key from request header"""
    api_key = request.headers.get('X-API-KEY')
    expected_key = app.config['API_KEY']
    
    if not api_key:
        logger.warning("Request without API key")
        return False
    
    if api_key != expected_key:
        logger.warning(f"Invalid API key: {api_key}")
        return False
    
    return True


# Species to DBD mapping
SPECIES_CLASSES = [
    'Ae-aegypti',           # Index 0 - DBD vector (primary)
    'Ae-albopictus',        # Index 1 - DBD vector (secondary)
    'Ae-vexans',            # Index 2 - Non-DBD
    'An-tessellatus',       # Index 3 - Non-DBD (malaria vector)
    'Cx-quinquefasciatus',  # Index 4 - Non-DBD (filariasis vector)
    'Cx-vishnui',           # Index 5 - Non-DBD
    'Misc'                  # Index 6 - Non-DBD (miscellaneous)
]

# DBD vectors (dengue fever vectors)
DBD_SPECIES = ['Ae-aegypti', 'Ae-albopictus']


def map_species_to_dbd(species):
    """
    Map mosquito species to DBD/Non-DBD category
    
    Args:
        species: Species name from classification
        
    Returns:
        tuple: (category, is_dbd) where category is 'dbd' or 'non_dbd'
    """
    is_dbd = species in DBD_SPECIES
    category = 'dbd' if is_dbd else 'non_dbd'
    return category, is_dbd


def allowed_file(filename):
    """Check if file extension is allowed"""
    allowed_extensions = os.getenv('ALLOWED_EXTENSIONS', 'jpg,jpeg,png').split(',')
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in allowed_extensions


def preprocess_image(image_path, target_size=224):
    """Preprocess image for TFLite model inference"""
    try:
        # Load image
        image = Image.open(image_path)
        
        # Convert to RGB if needed
        if image.mode != 'RGB':
            image = image.convert('RGB')
        
        # Resize to target size
        image = image.resize((target_size, target_size))
        
        # Convert to numpy array
        image_array = np.array(image, dtype=np.float32)
        
        # Normalize to [0, 1]
        image_array = image_array / 255.0
        
        # Add batch dimension
        image_array = np.expand_dims(image_array, axis=0)
        
        return image_array
        
    except Exception as e:
        logger.error(f"Error preprocessing image: {e}")
        return None


def classify_mosquito(image_path):
    """Classify mosquito image using TFLite model"""
    try:
        start_time = time.time()
        
        # Preprocess image
        image_array = preprocess_image(image_path, app.config['IMAGE_SIZE'])
        if image_array is None:
            return None
        
        # Get input and output tensors
        input_details = tflite_interpreter.get_input_details()
        output_details = tflite_interpreter.get_output_details()
        
        # Set input tensor
        tflite_interpreter.set_tensor(input_details[0]['index'], image_array)
        
        # Run inference
        tflite_interpreter.invoke()
        
        # Get output tensor
        predictions = tflite_interpreter.get_tensor(output_details[0]['index'])
        
        # Process predictions for multi-class classification (7 species)
        species_predictions = predictions[0]
        
        # Get predicted species (highest probability)
        predicted_index = int(np.argmax(species_predictions))
        predicted_species = SPECIES_CLASSES[predicted_index]
        species_confidence = float(species_predictions[predicted_index])
        
        # Map species to DBD/Non-DBD category
        dbd_category, is_dbd = map_species_to_dbd(predicted_species)
        
        # Calculate DBD and Non-DBD confidence based on species
        # Sum probabilities of all DBD species vs Non-DBD species
        dbd_confidence = 0.0
        non_dbd_confidence = 0.0
        
        for idx, prob in enumerate(species_predictions):
            species = SPECIES_CLASSES[idx]
            if species in DBD_SPECIES:
                dbd_confidence += float(prob)
            else:
                non_dbd_confidence += float(prob)
        
        processing_time = time.time() - start_time
        
        result = {
            'label': dbd_category,  # 'dbd' or 'non_dbd'
            'confidence': species_confidence,  # Confidence of predicted species
            'species': predicted_species,  # Actual species name
            'species_confidence': species_confidence,
            'dbd_confidence': dbd_confidence,  # Total probability of DBD species
            'non_dbd_confidence': non_dbd_confidence,  # Total probability of Non-DBD species
            'processing_time': processing_time,
            'all_predictions': {
                species: float(prob) 
                for species, prob in zip(SPECIES_CLASSES, species_predictions)
            }
        }
        
        logger.info(f"Classification result: {predicted_species} → {dbd_category} ({species_confidence:.3f}) in {processing_time:.3f}s")
        
        return result
        
    except Exception as e:
        logger.error(f"Classification error: {e}")
        logger.error(traceback.format_exc())
        return None


def save_to_firebase(sample_id, device_id, classification_result, image_path, metadata):
    """Save classification result to Firebase Realtime Database"""
    if not firebase_initialized:
        logger.warning("Firebase not initialized, skipping save")
        return False
    
    try:
        ref = db.reference('classifications')
        
        data = {
            'sample_id': sample_id,
            'device_id': device_id,
            'label': classification_result['label'],  # 'dbd' or 'non_dbd'
            'species': classification_result['species'],  # Actual species name
            'confidence': classification_result['confidence'],
            'species_confidence': classification_result['species_confidence'],
            'dbd_confidence': classification_result['dbd_confidence'],
            'non_dbd_confidence': classification_result['non_dbd_confidence'],
            'processing_time': classification_result['processing_time'],
            'all_predictions': classification_result.get('all_predictions', {}),
            'timestamp': int(time.time() * 1000),
            'image_path': image_path,
            'metadata': metadata
        }
        
        # Save classification
        ref.child(sample_id).set(data)
        
        # Update device statistics
        update_device_stats(device_id, classification_result['label'])
        
        logger.info(f"[OK] Saved classification to Firebase: {sample_id}")
        return True
        
    except Exception as e:
        logger.error(f"Failed to save to Firebase: {e}")
        logger.error(traceback.format_exc())
        return False


def update_device_stats(device_id, label):
    """Update device statistics in Firebase"""
    try:
        stats_ref = db.reference(f'device_stats/{device_id}')
        current_stats = stats_ref.get() or {
            'total_count': 0,
            'dbd_count': 0,
            'non_dbd_count': 0
        }
        
        # Update counts
        current_stats['total_count'] += 1
        if label == 'dbd':
            current_stats['dbd_count'] += 1
        else:
            current_stats['non_dbd_count'] += 1
        
        # Calculate percentage
        total = current_stats['total_count']
        current_stats['dbd_percentage'] = round((current_stats['dbd_count'] / total) * 100, 2) if total > 0 else 0
        current_stats['last_updated'] = int(time.time() * 1000)
        
        stats_ref.set(current_stats)
        
    except Exception as e:
        logger.error(f"Failed to update device stats: {e}")


# ============================================================================
# API ENDPOINTS
# ============================================================================

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'timestamp': int(time.time() * 1000),
        'model_loaded': tflite_interpreter is not None,
        'firebase_connected': firebase_initialized,
        'uptime': time.time()
    }), 200


@app.route('/stats', methods=['GET'])
def get_stats():
    """Get classification statistics"""
    try:
        stats = {
            'server_stats': classification_stats,
            'timestamp': int(time.time() * 1000)
        }
        
        # Get Firebase stats if available
        if firebase_initialized:
            try:
                device_stats_ref = db.reference('device_stats')
                device_stats = device_stats_ref.get() or {}
                stats['device_stats'] = device_stats
                
                # Calculate totals
                total_classifications = sum(device.get('total_count', 0) for device in device_stats.values())
                total_dbd = sum(device.get('dbd_count', 0) for device in device_stats.values())
                
                stats['system_totals'] = {
                    'total_devices': len(device_stats),
                    'total_classifications': total_classifications,
                    'total_dbd': total_dbd,
                    'total_non_dbd': total_classifications - total_dbd
                }
                
            except Exception as e:
                logger.error(f"Error fetching Firebase stats: {e}")
        
        return jsonify(stats), 200
        
    except Exception as e:
        logger.error(f"Error in get_stats: {e}")
        return jsonify({'error': str(e)}), 500


@app.route('/upload', methods=['POST'])
def upload_image():
    """Handle image upload from ESP32-CAM and classify mosquito"""
    
    # Verify API key
    if not verify_api_key():
        return jsonify({'error': 'Unauthorized - Invalid API key'}), 401
    
    # Check if image file is present
    if 'image' not in request.files:
        logger.warning("Upload request without image file")
        return jsonify({'error': 'No image file provided'}), 400
    
    file = request.files['image']
    
    if file.filename == '':
        return jsonify({'error': 'No file selected'}), 400
    
    if not allowed_file(file.filename):
        return jsonify({'error': 'Invalid file type'}), 400
    
    try:
        # Get metadata from form data
        device_id = request.form.get('device_id', 'unknown')
        timestamp = request.form.get('timestamp', str(int(time.time() * 1000)))
        rssi = request.form.get('rssi', '0')
        temperature = request.form.get('temperature', '0')
        humidity = request.form.get('humidity', '0')
        
        # Generate sample ID
        sample_id = f"{device_id}_{timestamp}"
        
        # Save uploaded file
        filename = secure_filename(f"{sample_id}.jpg")
        file_path = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        file.save(file_path)
        
        file_size = os.path.getsize(file_path)
        logger.info(f"📸 Received image from {device_id}: {filename} ({file_size} bytes)")
        
        # Classify mosquito
        classification_result = classify_mosquito(file_path)
        
        if classification_result is None:
            classification_stats['errors'] += 1
            return jsonify({'error': 'Classification failed'}), 500
        
        # Update stats
        classification_stats['total'] += 1
        if classification_result['label'] == 'dbd':
            classification_stats['dbd'] += 1
        else:
            classification_stats['non_dbd'] += 1
        
        # Prepare metadata
        metadata = {
            'device_id': device_id,
            'rssi': int(rssi),
            'temperature': float(temperature) if temperature != '0' else None,
            'humidity': float(humidity) if humidity != '0' else None,
            'file_size': file_size,
            'received_at': int(time.time() * 1000)
        }
        
        # Save to Firebase
        firebase_saved = save_to_firebase(
            sample_id,
            device_id,
            classification_result,
            file_path,
            metadata
        )
        
        # Prepare response
        response_data = {
            'status': 'success',
            'sample_id': sample_id,
            'device_id': device_id,
            'classification': {
                'label': classification_result['label'],  # 'dbd' or 'non_dbd'
                'species': classification_result['species'],  # Actual species name
                'confidence': classification_result['confidence'],
                'species_confidence': classification_result['species_confidence'],
                'dbd_confidence': classification_result['dbd_confidence'],
                'non_dbd_confidence': classification_result['non_dbd_confidence'],
                'processing_time': classification_result['processing_time'],
                'all_predictions': classification_result.get('all_predictions', {})
            },
            'firebase_saved': firebase_saved,
            'message': f"Classified as {classification_result['species']} → {classification_result['label']} with {classification_result['confidence']:.1%} confidence"
        }
        
        logger.info(f"[OK] Classification complete: {classification_result['species']} → {classification_result['label']} ({classification_result['confidence']:.3f})")
        
        return jsonify(response_data), 200
        
    except Exception as e:
        logger.error(f"Error processing upload: {e}")
        logger.error(traceback.format_exc())
        classification_stats['errors'] += 1
        return jsonify({'error': str(e)}), 500


@app.route('/', methods=['GET'])
def index():
    """Root endpoint with server information"""
    return jsonify({
        'name': 'MosQ IoT Inference Server',
        'version': '1.0.0',
        'status': 'running',
        'endpoints': {
            'health': '/health',
            'stats': '/stats',
            'upload': '/upload (POST with X-API-KEY header)'
        },
        'documentation': 'https://github.com/rioBMO/Mosq-IOT'
    }), 200


# ============================================================================
# INITIALIZATION
# ============================================================================

def initialize_server():
    """Initialize server components"""
    logger.info("="*60)
    logger.info("MosQ IoT Inference Server Starting...")
    logger.info("="*60)
    
    # Load TFLite model
    logger.info("Loading TFLite model...")
    if not load_tflite_model():
        logger.error("[ERROR] Failed to load model. Server starting without classification capability.")
        logger.error("Please run 'python convert_model.py' to convert your Keras model first.")
    
    # Initialize Firebase
    logger.info("Initializing Firebase connection...")
    initialize_firebase()
    
    logger.info("="*60)
    logger.info("[OK] Server initialization complete")
    logger.info(f"[SERVER] Running on {os.getenv('HOST', '0.0.0.0')}:{os.getenv('PORT', 5000)}")
    logger.info(f"[CONFIG] Upload folder: {app.config['UPLOAD_FOLDER']}")
    logger.info(f"[CONFIG] API Key: {app.config['API_KEY'][:10]}...")
    logger.info("="*60)


if __name__ == '__main__':
    initialize_server()
    
    app.run(
        host=os.getenv('HOST', '0.0.0.0'),
        port=int(os.getenv('PORT', 5000)),
        debug=os.getenv('FLASK_DEBUG', 'False').lower() == 'true'
    )
