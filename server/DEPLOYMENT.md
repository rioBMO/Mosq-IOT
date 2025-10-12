# 🚀 Deployment Guide - MosQ IoT Server

## Pilihan Deployment

### 1️⃣ **Ngrok (Untuk Testing/Development)**

**Kelebihan:**
- Setup sangat cepat (5 menit)
- URL publik langsung
- Gratis tier tersedia
- Cocok untuk testing ESP32 dari luar jaringan

**Langkah:**

```bash
# 1. Download ngrok dari https://ngrok.com/download
# 2. Extract dan masukkan ke PATH

# 3. Jalankan server Flask
python app.py

# 4. Di terminal baru, jalankan ngrok
ngrok http 5000

# 5. Copy URL yang diberikan
# Contoh: https://abc123.ngrok.io
```

**Catatan:** URL berubah setiap restart kecuali pakai akun berbayar

---

### 2️⃣ **Railway.app (RECOMMENDED untuk Production)**

**Kelebihan:**
- URL tetap dan tidak berubah
- HTTPS otomatis
- Deploy dari GitHub
- Gratis 500 jam/bulan
- Environment variables support

**Langkah:**

#### A. Persiapan Project

1. Buat file `Procfile`:
```
web: python server/app.py
```

2. Buat file `railway.json`:
```json
{
  "$schema": "https://railway.app/railway.schema.json",
  "build": {
    "builder": "NIXPACKS"
  },
  "deploy": {
    "startCommand": "cd server && python app.py",
    "restartPolicyType": "ON_FAILURE"
  }
}
```

3. Update `server/app.py` untuk production:
```python
if __name__ == '__main__':
    initialize_server()
    
    port = int(os.getenv('PORT', 5000))
    app.run(
        host='0.0.0.0',
        port=port,
        debug=False
    )
```

#### B. Deploy ke Railway

1. Push ke GitHub:
```bash
git add .
git commit -m "Prepare for Railway deployment"
git push origin main
```

2. Buka [railway.app](https://railway.app)
3. Login dengan GitHub
4. New Project → Deploy from GitHub
5. Pilih repository `Mosq-IOT`
6. Add variables:
   - `API_KEY`
   - `FIREBASE_CRED_PATH` 
   - `FIREBASE_DB_URL`
   - Paste isi `service-account-key.json` sebagai variable

7. Deploy! URL akan seperti: `https://mosq-iot-production.up.railway.app`

---

### 3️⃣ **Google Cloud Run**

**Kelebihan:**
- Gratis 2 juta requests/bulan
- Auto-scaling
- Custom domain support
- Sangat reliable

**Langkah:**

#### A. Buat `Dockerfile` di root project:

```dockerfile
FROM python:3.12-slim

WORKDIR /app

# Install dependencies
COPY server/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application
COPY server/ .

# Create necessary directories
RUN mkdir -p uploads logs models

# Expose port
EXPOSE 8080

# Run application
CMD exec gunicorn --bind :$PORT --workers 1 --threads 8 --timeout 0 app:app
```

#### B. Update `requirements.txt`, tambahkan:
```
gunicorn==21.2.0
```

#### C. Deploy:

```bash
# Install Google Cloud CLI
# https://cloud.google.com/sdk/docs/install

# Login
gcloud auth login

# Set project
gcloud config set project YOUR_PROJECT_ID

# Build and deploy
gcloud run deploy mosq-iot-server \
  --source . \
  --platform managed \
  --region asia-southeast1 \
  --allow-unauthenticated \
  --set-env-vars API_KEY=your-key,FIREBASE_DB_URL=your-url
```

---

### 4️⃣ **Render.com**

**Kelebihan:**
- Gratis tier permanen
- Static URL
- GitHub auto-deploy
- Zero config

**Langkah:**

1. Push ke GitHub
2. Buka [render.com](https://render.com)
3. New Web Service → Connect GitHub
4. Pilih repo `Mosq-IOT`
5. Settings:
   - **Build Command:** `cd server && pip install -r requirements.txt`
   - **Start Command:** `cd server && python app.py`
   - **Environment:** Python 3
6. Add Environment Variables
7. Deploy!

URL: `https://mosq-iot.onrender.com`

---

## 📝 Konfigurasi ESP32 untuk URL Deployment

Setelah deploy, update ESP32 code:

```cpp
// Ganti dari IP lokal
// const char* serverUrl = "http://192.168.1.100:5000/upload";

// Ke URL deployment
const char* serverUrl = "https://mosq-iot-production.up.railway.app/upload";
```

---

## 🔒 Security untuk Production

1. **API Key yang Kuat:**
```env
API_KEY=mosq-iot-prod-$(openssl rand -hex 16)
```

2. **Firebase Rules:**
```json
{
  "rules": {
    "classifications": {
      ".read": "auth != null",
      ".write": "auth != null"
    },
    "device_stats": {
      ".read": "auth != null",
      ".write": "auth != null"
    }
  }
}
```

3. **HTTPS Only** - Gunakan HTTPS untuk production

4. **Rate Limiting** - Tambahkan Flask-Limiter:
```python
from flask_limiter import Limiter

limiter = Limiter(
    app=app,
    key_func=lambda: request.headers.get('X-API-KEY'),
    default_limits=["100 per hour"]
)
```

---

## 📊 Monitoring

### Railway
- Built-in logs dan metrics
- Monitor di dashboard Railway

### Google Cloud Run
- Cloud Logging
- Cloud Monitoring
- Error Reporting

### Render
- Logs di dashboard
- Health checks otomatis

---

## 💰 Estimasi Biaya

| Platform | Free Tier | Cocok Untuk |
|----------|-----------|-------------|
| ngrok | Ya (terbatas) | Testing |
| Railway | 500 jam/bulan | Development-Production |
| Google Cloud Run | 2M requests/bulan | Production |
| Render | 750 jam/bulan | Development-Production |

**Rekomendasi:** Mulai dengan **Railway** atau **Render** untuk production-ready deployment dengan URL tetap.

---

## 🚀 Quick Start (Railway)

```bash
# 1. Push ke GitHub
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/rioBMO/Mosq-IOT.git
git push -u origin main

# 2. Deploy di Railway
# - Buka railway.app
# - Connect GitHub
# - Deploy!

# 3. Copy URL deployment
# 4. Update ESP32 dengan URL baru
# 5. Done! ✅
```
