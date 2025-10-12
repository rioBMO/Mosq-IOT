# 🦟 Mosquito Species Classification & DBD Mapping

## Model Overview

Model ini mengklasifikasikan 7 kategori spesies nyamuk:

### **DBD Vectors (Dengue Fever)** ✅
1. **Ae-aegypti** (Aedes aegypti) - Vektor utama DBD
2. **Ae-albopictus** (Aedes albopictus) - Vektor sekunder DBD

### **Non-DBD Species** ❌
3. **Ae-vexans** (Aedes vexans) - Tidak menularkan DBD
4. **An-tessellatus** (Anopheles tessellatus) - Vektor malaria
5. **Cx-quinquefasciatus** (Culex quinquefasciatus) - Vektor filariasis
6. **Cx-vishnui** (Culex vishnui) - Tidak menularkan DBD
7. **Misc** - Spesies lain/tidak teridentifikasi

---

## Classification Flow

```
Input Image
    ↓
TFLite Model
    ↓
7-Class Prediction → [Ae-aegypti, Ae-albopictus, Ae-vexans, ...]
    ↓
Species Mapping
    ↓
DBD / Non-DBD Category
```

---

## Response Format

### Example 1: DBD Vector Detected

**Input:** Gambar nyamuk Aedes aegypti

**Response:**
```json
{
  "status": "success",
  "sample_id": "ESP32-001_1696598400000",
  "device_id": "ESP32-001",
  "classification": {
    "label": "dbd",
    "species": "Ae-aegypti",
    "confidence": 0.89,
    "species_confidence": 0.89,
    "dbd_confidence": 0.92,
    "non_dbd_confidence": 0.08,
    "processing_time": 0.15,
    "all_predictions": {
      "Ae-aegypti": 0.89,
      "Ae-albopictus": 0.03,
      "Ae-vexans": 0.02,
      "An-tessellatus": 0.01,
      "Cx-quinquefasciatus": 0.02,
      "Cx-vishnui": 0.01,
      "Misc": 0.02
    }
  },
  "firebase_saved": true,
  "message": "Classified as Ae-aegypti → dbd with 89.0% confidence"
}
```

### Example 2: Non-DBD Vector Detected

**Input:** Gambar nyamuk Culex quinquefasciatus

**Response:**
```json
{
  "status": "success",
  "sample_id": "ESP32-001_1696598400001",
  "device_id": "ESP32-001",
  "classification": {
    "label": "non_dbd",
    "species": "Cx-quinquefasciatus",
    "confidence": 0.85,
    "species_confidence": 0.85,
    "dbd_confidence": 0.07,
    "non_dbd_confidence": 0.93,
    "processing_time": 0.14,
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
  "firebase_saved": true,
  "message": "Classified as Cx-quinquefasciatus → non_dbd with 85.0% confidence"
}
```

---

## Firebase Data Structure

```json
{
  "classifications": {
    "ESP32-001_1696598400000": {
      "sample_id": "ESP32-001_1696598400000",
      "device_id": "ESP32-001",
      "label": "dbd",
      "species": "Ae-aegypti",
      "confidence": 0.89,
      "species_confidence": 0.89,
      "dbd_confidence": 0.92,
      "non_dbd_confidence": 0.08,
      "processing_time": 0.15,
      "all_predictions": {
        "Ae-aegypti": 0.89,
        "Ae-albopictus": 0.03,
        "...": "..."
      },
      "timestamp": 1696598400000,
      "image_path": "uploads/ESP32-001_1696598400000.jpg",
      "metadata": {
        "rssi": -45,
        "temperature": 28.5,
        "humidity": 75.0,
        "file_size": 156789
      }
    }
  },
  "device_stats": {
    "ESP32-001": {
      "total_count": 50,
      "dbd_count": 15,
      "non_dbd_count": 35,
      "dbd_percentage": 30.0,
      "last_updated": 1696598400000
    }
  }
}
```

---

## Confidence Calculation

### Species Confidence
Probabilitas untuk spesies yang diprediksi (0-1)

### DBD Confidence
Jumlah probabilitas dari semua spesies DBD:
```
dbd_confidence = P(Ae-aegypti) + P(Ae-albopictus)
```

### Non-DBD Confidence
Jumlah probabilitas dari semua spesies Non-DBD:
```
non_dbd_confidence = P(Ae-vexans) + P(An-tessellatus) + 
                     P(Cx-quinquefasciatus) + P(Cx-vishnui) + P(Misc)
```

---

## Model Configuration

### Update `.env` file:

```env
# Model path - ganti dengan model 7-class Anda
MODEL_PATH=models/mosquito_classification_model.tflite

# Image size (sesuaikan dengan model Anda)
IMAGE_SIZE=224

# Confidence threshold
CONFIDENCE_THRESHOLD=0.5
```

---

## Testing

### Test dengan cURL:

```bash
curl -X POST http://localhost:5000/upload \
  -H "X-API-KEY: mosquito-iot-2024" \
  -F "image=@test_aedes_aegypti.jpg" \
  -F "device_id=ESP32-TEST" \
  -F "timestamp=1696598400000"
```

### Expected Output:
```json
{
  "status": "success",
  "classification": {
    "label": "dbd",
    "species": "Ae-aegypti",
    "confidence": 0.89,
    ...
  },
  "message": "Classified as Ae-aegypti → dbd with 89.0% confidence"
}
```

---

## Notes

1. **Mapping Logic**: Hanya `Ae-aegypti` dan `Ae-albopictus` yang diklasifikasikan sebagai DBD
2. **Confidence**: Model memberikan probabilitas untuk setiap spesies
3. **All Predictions**: Response mencakup probabilitas untuk semua 7 kelas
4. **Firebase**: Data disimpan dengan informasi spesies lengkap untuk analisis

---

## Modifikasi Mapping

Jika ingin menambah/mengubah spesies DBD, edit di `app.py`:

```python
# Edit bagian ini:
DBD_SPECIES = ['Ae-aegypti', 'Ae-albopictus']  # Tambah spesies di sini
```

Restart server setelah perubahan:
```bash
python app.py
```
