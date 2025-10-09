# 🦟 MosQ IoT Server - Quick Start Guide

## ✅ Setup Complete!

Your Flask inference server has been successfully created and is ready to use!

## 📊 Current Status

✅ **Server Created**: All files and structure in place
✅ **Dependencies Installed**: Flask, TensorFlow, OpenCV, etc.
✅ **Server Running**: http://127.0.0.1:5000 (and http://10.10.193.153:5000)
⚠️ **Model**: Needs conversion (you have `dbd_classifier.tflite` in models/)
⚠️ **Firebase**: Credentials not configured yet

## 🚀 Next Steps

### 1. **Configure Firebase Credentials**

Download your Firebase service account JSON file and save it as:
```
d:\KMIPN\IOT\server\service-account-key.json
```

**How to get it:**
1. Go to Firebase Console: https://console.firebase.google.com
2. Select project "mosq-iot"
3. Settings → Service Accounts
4. Click "Generate new private key"
5. Download and save to `server/` folder

### 2. **Convert Your Model (if needed)**

If you want to convert `best_mnv2.h5` or `dbd_classifier_final.keras`:

```bash
cd server
python convert_model.py
```

**Note**: You already have `dbd_classifier.tflite` in models/, so you can use that!

Just update `.env`:
```env
MODEL_PATH=models/dbd_classifier.tflite
```

### 3. **Test the Server**

```bash
cd server
python test_server.py
```

This will test all endpoints and verify everything works.

### 4. **Use Your Model**

Update `.env` to point to your existing model:
```env
MODEL_PATH=models/dbd_classifier.tflite
```

Then restart the server.

## 📡 Testing the API

### Health Check
```bash
curl http://localhost:5000/health
```

### Get Statistics
```bash
curl http://localhost:5000/stats
```

### Upload Image for Classification
```bash
curl -X POST http://localhost:5000/upload \
  -H "X-API-KEY: your-api-key-here" \
  -F "image=@test_image.jpg" \
  -F "device_id=MOSQ-001" \
  -F "timestamp=1696598400000"
```

## 🔧 Server Configuration

Edit `server/.env` to customize:

```env
# API Security - Change this!
API_KEY=your-api-key-here

# Model path
MODEL_PATH=models/dbd_classifier.tflite

# Firebase
FIREBASE_CRED_PATH=service-account-key.json
FIREBASE_DB_URL=https://your-project-id-default-rtdb.asia-southeast1.firebasedatabase.app

# Server settings
HOST=0.0.0.0
PORT=5000
```

## 📱 ESP32 Integration

Your ESP32 should send POST requests to:
```
http://[YOUR_LAPTOP_IP]:5000/upload
```

With headers:
```
X-API-KEY: your-api-key-here
Content-Type: multipart/form-data
```

## 🎯 What You Have Now

```
server/
├── app.py              ✅ Main Flask server
├── convert_model.py    ✅ Model conversion tool
├── test_server.py      ✅ Test suite
├── setup.py           ✅ Setup assistant
├── requirements.txt    ✅ Dependencies
├── .env               ✅ Configuration
├── README.md          ✅ Documentation
├── models/
│   └── dbd_classifier.tflite  ✅ Your model
├── uploads/           ✅ Image storage
└── logs/              ✅ Server logs
```

## 🔄 Running the Server

**Development mode:**
```bash
python server/app.py
```

**Production mode:**
Update `.env`:
```env
FLASK_ENV=production
FLASK_DEBUG=False
```

## 📊 Monitoring

- **Logs**: Check `server/logs/server.log`
- **Stats**: Visit http://localhost:5000/stats
- **Health**: Visit http://localhost:5000/health

## 🆘 Troubleshooting

### Model not loading?
- Check MODEL_PATH in .env
- Ensure .tflite file exists in models/
- Run `python convert_model.py` if needed

### Firebase not connecting?
- Verify service-account-key.json exists
- Check FIREBASE_DB_URL is correct
- Test Firebase console access

### Port already in use?
- Change PORT in .env
- Or stop other services using port 5000

## 📚 Documentation

Full documentation in `server/README.md`

## 🎉 You're Ready!

Your MosQ IoT Inference Server is ready to classify mosquito images!

**Server is running at:**
- Local: http://127.0.0.1:5000
- Network: http://10.10.193.153:5000

Connect your ESP32-CAM to the network address to start real-time classification! 🦟
