# 🦟 MosQ IoT - Species Classification Update

## ✅ Apa Yang Sudah Diubah

Server sekarang sudah support **klasifikasi 7 spesies nyamuk** dengan otomatis mapping ke kategori **DBD/Non-DBD**.

---

## 📋 Mapping Spesies ke DBD

### **DBD Vectors (akan diklasifikasikan sebagai "dbd"):**
- ✅ **Ae-aegypti** (Aedes aegypti) - Vektor utama DBD
- ✅ **Ae-albopictus** (Aedes albopictus) - Vektor sekunder DBD

### **Non-DBD (akan diklasifikasikan sebagai "non_dbd"):**
- ❌ **Ae-vexans** (Aedes vexans)
- ❌ **An-tessellatus** (Anopheles tessellatus) - Vektor malaria
- ❌ **Cx-quinquefasciatus** (Culex quinquefasciatus) - Vektor filariasis
- ❌ **Cx-vishnui** (Culex vishnui)
- ❌ **Misc** (Lain-lain)

---

## 🚀 Cara Menggunakan

### 1. Simpan Model Baru

```powershell
# Copy model ke folder models/
cd "d:\Server MosQ\Mosq-IOT\server"
copy "C:\path\to\mosquito_classification_model.tflite" models\
```

### 2. Pastikan .env Sudah Benar

File `.env` sudah diupdate:
```env
MODEL_PATH=models/mosquito_classification_model.tflite
```

### 3. Restart Server

```powershell
# Aktifkan venv (jika belum)
cd "d:\Server MosQ\Mosq-IOT\server"
.\venv\Scripts\python.exe app.py
```

---

## 📊 Contoh Response

### Input: Gambar Aedes aegypti

```json
{
  "status": "success",
  "classification": {
    "label": "dbd",                    // Kategori: DBD atau Non-DBD
    "species": "Ae-aegypti",          // Spesies yang terdeteksi
    "confidence": 0.89,                // Confidence untuk spesies
    "dbd_confidence": 0.92,            // Total probability DBD species
    "non_dbd_confidence": 0.08,        // Total probability Non-DBD species
    "all_predictions": {               // Semua probabilitas
      "Ae-aegypti": 0.89,
      "Ae-albopictus": 0.03,
      "Ae-vexans": 0.02,
      "An-tessellatus": 0.01,
      "Cx-quinquefasciatus": 0.02,
      "Cx-vishnui": 0.01,
      "Misc": 0.02
    }
  },
  "message": "Classified as Ae-aegypti → dbd with 89.0% confidence"
}
```

### Input: Gambar Culex quinquefasciatus

```json
{
  "status": "success",
  "classification": {
    "label": "non_dbd",                // Kategori Non-DBD
    "species": "Cx-quinquefasciatus",  // Spesies Culex
    "confidence": 0.85,
    "dbd_confidence": 0.07,
    "non_dbd_confidence": 0.93,
    "all_predictions": {
      "Ae-aegypti": 0.02,
      "Ae-albopictus": 0.05,
      "Ae-vexans": 0.03,
      "An-tessellatus": 0.02,
      "Cx-quinquefasciatus": 0.85,
      "Cx-vishnui": 0.02,
      "Misc": 0.01
    }
  },
  "message": "Classified as Cx-quinquefasciatus → non_dbd with 85.0% confidence"
}
```

---

## 🔥 Data di Firebase

Firebase sekarang menyimpan data lengkap:

```json
{
  "classifications": {
    "ESP32-001_1234567890": {
      "label": "dbd",                    // Kategori
      "species": "Ae-aegypti",          // Spesies detail
      "confidence": 0.89,
      "dbd_confidence": 0.92,
      "non_dbd_confidence": 0.08,
      "all_predictions": {...},          // Semua probabilitas
      "timestamp": 1234567890,
      "device_id": "ESP32-001",
      "image_path": "uploads/ESP32-001_1234567890.jpg"
    }
  },
  "device_stats": {
    "ESP32-001": {
      "total_count": 100,
      "dbd_count": 25,                   // Aedes aegypti + albopictus
      "non_dbd_count": 75,               // Spesies lainnya
      "dbd_percentage": 25.0
    }
  }
}
```

---

## 🧪 Testing

### Test dengan Postman/Thunder Client:

**POST** `http://localhost:5000/upload`

**Headers:**
```
X-API-KEY: mosquito-iot-2024
```

**Body (form-data):**
```
image: [file gambar nyamuk]
device_id: ESP32-TEST
timestamp: 1696598400000
```

**Expected Response:**
- Jika Aedes aegypti/albopictus → `label: "dbd"`
- Jika spesies lain → `label: "non_dbd"`
- Plus detail `species` name dan `all_predictions`

---

## 🔧 Troubleshooting

### Error: "Model output shape mismatch"

**Penyebab:** Model output bukan 7 class

**Solusi:** Pastikan model Anda output shape `(1, 7)` untuk 7 spesies

### Error: "Index out of range"

**Penyebab:** Urutan class di model berbeda

**Solusi:** Update `SPECIES_CLASSES` di `app.py` sesuai urutan training model Anda:

```python
SPECIES_CLASSES = [
    'Ae-aegypti',           # Index 0
    'Ae-albopictus',        # Index 1
    'Ae-vexans',            # Index 2
    'An-tessellatus',       # Index 3
    'Cx-quinquefasciatus',  # Index 4
    'Cx-vishnui',           # Index 5
    'Misc'                  # Index 6
]
```

### Ingin Menambah Spesies DBD?

Edit di `app.py`:
```python
# Tambah spesies yang dianggap vektor DBD
DBD_SPECIES = ['Ae-aegypti', 'Ae-albopictus', 'Another-species']
```

---

## 📝 Files Modified

1. ✅ `server/app.py` - Logic klasifikasi dan mapping
2. ✅ `server/.env` - Path model baru
3. ✅ `server/SPECIES_MAPPING.md` - Dokumentasi detail
4. ✅ `server/SPECIES_UPDATE.md` - Summary ini

---

## ✅ Ready to Use!

Server siap digunakan dengan fitur baru:
- ✅ Klasifikasi 7 spesies nyamuk
- ✅ Auto mapping ke DBD/Non-DBD
- ✅ Response dengan detail spesies
- ✅ Firebase save dengan info lengkap
- ✅ Support existing ESP32 code

**Start server:**
```powershell
cd "d:\Server MosQ\Mosq-IOT\server"
.\venv\Scripts\python.exe app.py
```

**Test endpoint:**
```bash
curl -X POST http://localhost:5000/upload \
  -H "X-API-KEY: mosquito-iot-2024" \
  -F "image=@test.jpg" \
  -F "device_id=TEST-001" \
  -F "timestamp=1234567890"
```

🎉 **Done!** Server siap menerima request dari ESP32-CAM!
