# 🦟 MosQ IoT Inference Server

Flask-based inference server for real-time mosquito classification using TensorFlow Lite.

## 🏗️ Architecture

```
ESP32-CAM → Flask Server (TFLite) → Firebase RTDB → React Dashboard
    ↓           ↓                        ↓              ↓
  Capture   Classify (dbd/non_dbd)   Store Results   Real-time UI
```

## 📋 Features

- **TensorFlow Lite Inference** - Fast CPU-based classification
- **RESTful API** - Simple HTTP endpoints for ESP32 integration
- **Firebase Integration** - Real-time data synchronization
- **API Key Authentication** - Secure ESP32 connections
- **Comprehensive Logging** - Track all classifications and errors
- **Statistics Dashboard** - Monitor system performance

## 🚀 Quick Start

### 1. Install Dependencies

```bash
# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

# Install packages
pip install -r requirements.txt
```

### 2. Convert Your Model

Place your trained Keras model (`.h5` or `.keras`) in the `models/` folder, then run:

```bash
python convert_model.py
```

This will convert your model to TensorFlow Lite format for optimized inference.

### 3. Configure Environment

Copy `.env.example` to `.env` and update the values:

```bash
cp .env.example .env
```

Edit `.env`:
```env
API_KEY=your-secure-api-key-here
FIREBASE_CREDS_PATH=path/to/service-account-key.json
FIREBASE_DATABASE_URL=https://your-project.firebaseio.com
```

### 4. Add Firebase Credentials

Download your Firebase service account JSON file and place it in the `server/` directory as `service-account-key.json`.

### 5. Start Server

```bash
python app.py
```

Server will start at `http://0.0.0.0:5000`

### 6. Test Server

```bash
# In another terminal
python test_server.py
```

## 📡 API Endpoints

### `GET /health`
Health check endpoint

**Response:**
```json
{
  "status": "healthy",
  "timestamp": 1696598400000,
  "model_loaded": true,
  "firebase_connected": true
}
```

### `GET /stats`
Get classification statistics

**Response:**
```json
{
  "server_stats": {
    "total": 150,
    "dbd": 45,
    "non_dbd": 105,
    "errors": 0
  },
  "device_stats": {
    "MOSQ-001": {
      "total_count": 50,
      "dbd_count": 15,
      "dbd_percentage": 30.0
    }
  }
}
```

### `POST /upload`
Upload and classify mosquito image

**Headers:**
```
X-API-KEY: your-api-key
Content-Type: multipart/form-data
```

**Form Data:**
- `image` (file) - JPEG image (224x224 recommended)
- `device_id` (string) - Device identifier
- `timestamp` (string) - Unix timestamp in milliseconds
- `rssi` (string) - WiFi signal strength (optional)
- `temperature` (string) - Temperature in Celsius (optional)
- `humidity` (string) - Humidity percentage (optional)

**Response:**
```json
{
  "status": "success",
  "sample_id": "MOSQ-001_1696598400000",
  "classification": {
    "label": "dbd",
    "confidence": 0.89,
    "dbd_confidence": 0.89,
    "non_dbd_confidence": 0.11,
    "processing_time": 0.15
  },
  "firebase_saved": true,
  "message": "Classified as dbd with 89.0% confidence"
}
```

## 🔧 Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `FLASK_ENV` | Flask environment | `development` |
| `HOST` | Server host | `0.0.0.0` |
| `PORT` | Server port | `5000` |
| `API_KEY` | API key for authentication | `mosq-iot-secure-key-2024` |
| `MODEL_PATH` | Path to TFLite model | `models/mosquito_classifier.tflite` |
| `IMAGE_SIZE` | Input image size | `224` |
| `CONFIDENCE_THRESHOLD` | Minimum confidence | `0.5` |
| `UPLOAD_FOLDER` | Upload directory | `uploads` |
| `MAX_UPLOAD_SIZE` | Max file size in bytes | `5242880` (5MB) |

### Model Configuration

The server expects a binary classification model with output format:
- Class 0: non_dbd (non-Aedes mosquito)
- Class 1: dbd (Aedes aegypti)

Input shape: `(1, 224, 224, 3)` - RGB images normalized to [0, 1]

## 📊 Firebase Schema

```json
{
  "classifications": {
    "MOSQ-001_1696598400000": {
      "sample_id": "MOSQ-001_1696598400000",
      "device_id": "MOSQ-001",
      "label": "dbd",
      "confidence": 0.89,
      "dbd_confidence": 0.89,
      "non_dbd_confidence": 0.11,
      "processing_time": 0.15,
      "timestamp": 1696598400000,
      "image_path": "uploads/MOSQ-001_1696598400000.jpg",
      "metadata": {
        "rssi": -45,
        "temperature": 28.5,
        "humidity": 75.0,
        "file_size": 156789
      }
    }
  },
  "device_stats": {
    "MOSQ-001": {
      "total_count": 50,
      "dbd_count": 15,
      "non_dbd_count": 35,
      "dbd_percentage": 30.0,
      "last_updated": 1696598400000
    }
  }
}
```

## 🔒 Security

- **API Key Authentication** - All upload requests require valid API key
- **File Type Validation** - Only JPEG/PNG images allowed
- **File Size Limits** - Maximum 5MB upload size
- **Input Sanitization** - Secure filename handling
- **Firebase Rules** - Configure appropriate security rules

## 🧪 Testing

### Manual Testing with curl

```bash
# Health check
curl http://localhost:5000/health

# Get statistics
curl http://localhost:5000/stats

# Upload image
curl -X POST http://localhost:5000/upload \
  -H "X-API-KEY: mosq-iot-secure-key-2024" \
  -F "image=@test_mosquito.jpg" \
  -F "device_id=TEST-001" \
  -F "timestamp=1696598400000"
```

### Automated Testing

```bash
python test_server.py
```

## 📁 Directory Structure

```
server/
├── app.py                 # Main Flask application
├── convert_model.py       # Model conversion script
├── test_server.py         # Test suite
├── requirements.txt       # Python dependencies
├── .env.example          # Environment template
├── .env                  # Environment config (create this)
├── models/               # TFLite models
│   └── mosquito_classifier.tflite
├── uploads/              # Uploaded images
├── logs/                 # Server logs
│   └── server.log
└── README.md            # This file
```

## 🐛 Troubleshooting

### Model Not Found
```
❌ Model file not found: models/mosquito_classifier.tflite
```
**Solution:** Run `python convert_model.py` to convert your Keras model

### Firebase Connection Failed
```
❌ Firebase initialization failed
```
**Solution:** 
1. Check `service-account-key.json` exists
2. Verify `FIREBASE_DATABASE_URL` in `.env`
3. Check Firebase project permissions

### Out of Memory
```
❌ TensorFlow Lite out of memory
```
**Solution:**
1. Use model optimization in conversion
2. Reduce image size
3. Close other applications

### Import Error: TensorFlow
```
ModuleNotFoundError: No module named 'tensorflow'
```
**Solution:** Install TensorFlow: `pip install tensorflow`

## 📈 Performance

- **Inference Time:** ~150-300ms per image (CPU)
- **Throughput:** ~3-6 images/second
- **Memory Usage:** ~500MB RAM
- **Model Size:** ~10-20MB (TFLite optimized)

## 🔄 Production Deployment

### Using systemd (Linux)

Create `/etc/systemd/system/mosq-iot.service`:

```ini
[Unit]
Description=MosQ IoT Inference Server
After=network.target

[Service]
Type=simple
User=your-user
WorkingDirectory=/path/to/server
Environment="PATH=/path/to/venv/bin"
ExecStart=/path/to/venv/bin/python app.py
Restart=always

[Install]
WantedBy=multi-user.target
```

Enable and start:
```bash
sudo systemctl enable mosq-iot
sudo systemctl start mosq-iot
```

### Using Docker

```dockerfile
FROM python:3.9-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
EXPOSE 5000
CMD ["python", "app.py"]
```

## 📝 License

MIT License - See repository for details

## 🤝 Contributing

Contributions welcome! Please check the main repository for guidelines.

## 📧 Support

For issues and questions, please open an issue on GitHub.

---

**Made with ❤️ for MosQ IoT Project**
