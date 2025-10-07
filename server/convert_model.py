"""
Model Conversion Script
Converts trained Keras models (.h5 or .keras) to TensorFlow Lite format
Optimized for CPU inference on laptop
"""

import tensorflow as tf
import numpy as np
import os
from pathlib import Path

class ModelConverter:
    def __init__(self, model_path, output_dir='models'):
        self.model_path = model_path
        self.output_dir = output_dir
        os.makedirs(output_dir, exist_ok=True)
        
    def load_model(self):
        """Load Keras model from .h5 or .keras file"""
        try:
            print(f"Loading model from: {self.model_path}")
            model = tf.keras.models.load_model(self.model_path)
            print(f"✅ Model loaded successfully")
            print(f"   Input shape: {model.input_shape}")
            print(f"   Output shape: {model.output_shape}")
            return model
        except Exception as e:
            print(f"❌ Error loading model: {e}")
            return None
    
    def convert_to_tflite(self, model, optimize=True):
        """Convert Keras model to TensorFlow Lite format"""
        try:
            # Create TFLite converter
            converter = tf.lite.TFLiteConverter.from_keras_model(model)
            
            if optimize:
                # Apply optimizations for better performance
                converter.optimizations = [tf.lite.Optimize.DEFAULT]
                
                # Use float16 quantization for smaller size and faster inference
                converter.target_spec.supported_types = [tf.float16]
                
                print("🔧 Applying optimizations...")
            
            # Convert the model
            print("🔄 Converting to TFLite...")
            tflite_model = converter.convert()
            
            print("✅ Model converted successfully")
            return tflite_model
            
        except Exception as e:
            print(f"❌ Error converting model: {e}")
            return None
    
    def save_tflite_model(self, tflite_model, output_name='mosquito_classifier.tflite'):
        """Save TFLite model to file"""
        try:
            output_path = os.path.join(self.output_dir, output_name)
            
            with open(output_path, 'wb') as f:
                f.write(tflite_model)
            
            file_size = os.path.getsize(output_path) / (1024 * 1024)  # MB
            print(f"✅ TFLite model saved to: {output_path}")
            print(f"   File size: {file_size:.2f} MB")
            
            return output_path
            
        except Exception as e:
            print(f"❌ Error saving model: {e}")
            return None
    
    def test_tflite_model(self, tflite_path):
        """Test TFLite model with random input"""
        try:
            # Load TFLite model
            interpreter = tf.lite.Interpreter(model_path=tflite_path)
            interpreter.allocate_tensors()
            
            # Get input and output details
            input_details = interpreter.get_input_details()
            output_details = interpreter.get_output_details()
            
            print("\n📊 TFLite Model Details:")
            print(f"   Input shape: {input_details[0]['shape']}")
            print(f"   Input type: {input_details[0]['dtype']}")
            print(f"   Output shape: {output_details[0]['shape']}")
            print(f"   Output type: {output_details[0]['dtype']}")
            
            # Test with random input
            input_shape = input_details[0]['shape']
            test_input = np.random.random(input_shape).astype(np.float32)
            
            interpreter.set_tensor(input_details[0]['index'], test_input)
            interpreter.invoke()
            
            output_data = interpreter.get_tensor(output_details[0]['index'])
            
            print(f"\n✅ Model test successful")
            print(f"   Output shape: {output_data.shape}")
            print(f"   Sample output: {output_data[0]}")
            
            return True
            
        except Exception as e:
            print(f"❌ Error testing model: {e}")
            return False
    
    def convert(self, output_name='mosquito_classifier.tflite', optimize=True):
        """Main conversion pipeline"""
        print("\n" + "="*60)
        print("🦟 MosQ IoT Model Conversion Pipeline")
        print("="*60 + "\n")
        
        # Load model
        model = self.load_model()
        if model is None:
            return None
        
        # Convert to TFLite
        tflite_model = self.convert_to_tflite(model, optimize=optimize)
        if tflite_model is None:
            return None
        
        # Save TFLite model
        tflite_path = self.save_tflite_model(tflite_model, output_name)
        if tflite_path is None:
            return None
        
        # Test TFLite model
        self.test_tflite_model(tflite_path)
        
        print("\n" + "="*60)
        print("✅ Conversion Complete!")
        print("="*60 + "\n")
        
        return tflite_path


def main():
    """Convert models from Google Colab training"""
    
    # Define model paths (update these paths to your actual model files)
    models_to_convert = [
        {
            'path': 'models/best_mnv2.h5',
            'output': 'mosquito_classifier_mnv2.tflite'
        },
        {
            'path': 'models/dbd_classifier_final.keras',
            'output': 'mosquito_classifier_final.tflite'
        }
    ]
    
    print("🦟 MosQ IoT - Model Conversion Tool\n")
    print("This script converts your trained Keras models to TensorFlow Lite format")
    print("for optimized CPU inference on your laptop.\n")
    
    # Ask which model to convert
    print("Available models:")
    for i, model_info in enumerate(models_to_convert, 1):
        print(f"  {i}. {model_info['path']}")
    print(f"  {len(models_to_convert) + 1}. Convert all models")
    
    try:
        choice = input(f"\nSelect model to convert (1-{len(models_to_convert) + 1}): ").strip()
        choice = int(choice)
        
        if choice == len(models_to_convert) + 1:
            # Convert all models
            for model_info in models_to_convert:
                if os.path.exists(model_info['path']):
                    converter = ModelConverter(model_info['path'])
                    converter.convert(output_name=model_info['output'])
                    print("\n")
                else:
                    print(f"⚠️  Model not found: {model_info['path']}\n")
        elif 1 <= choice <= len(models_to_convert):
            # Convert selected model
            model_info = models_to_convert[choice - 1]
            if os.path.exists(model_info['path']):
                converter = ModelConverter(model_info['path'])
                converter.convert(output_name=model_info['output'])
            else:
                print(f"❌ Model not found: {model_info['path']}")
        else:
            print("❌ Invalid choice")
            
    except ValueError:
        print("❌ Invalid input")
    except KeyboardInterrupt:
        print("\n\n⚠️  Conversion cancelled")


if __name__ == "__main__":
    # Example usage for direct conversion
    # Uncomment and modify the path to your model file
    
    # converter = ModelConverter('models/best_mnv2.h5')
    # converter.convert('mosquito_classifier.tflite')
    
    main()
