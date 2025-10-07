# MosQ IoT System

Complete IoT system untuk monitoring dan klasifikasi nyamuk Aedes aegypti real-time dengan ESP32-CAM, machine learning inference server, dan React dashboard.

## 🏗️ System Architecture

```
ESP32-CAM → Python Flask Server → Firebase RTDB → React Dashboard
    ↓              ↓                    ↓              ↓
Image Capture → ML Classification → Store Results → Real-time UI
```

## 🦟 Components

### 1. **React Dashboard** (`/frontend`)
- **Peta Interaktif**: Menampilkan lokasi semua perangkat dengan marker status
- **Real-time Updates**: Live classification results dari Firebase
- **Dashboard Analytics**: Kartu ringkasan dengan statistik total aedes dan tangkapan
- **Device Management**: Panel detail device dengan grafik trend dan distribusi
- **Responsive Design**: Optimized untuk desktop dan mobile

### 2. **Python Inference Server** (`/server`)
- **TensorFlow Lite Inference**: Fast CPU-based mosquito classification
- **Flask REST API**: Handles image uploads from ESP32-CAM
- **Firebase Integration**: Real-time database untuk storing results
- **Image Preprocessing**: Automatic resize dan normalization (224x224)
- **API Security**: API key authentication dan error handling

### 3. **ESP32-CAM Client** (`/esp32`)
- **Camera Capture**: High-quality JPEG images (224x224, ~100-200KB)
- **WiFi Communication**: Multipart upload ke inference server
- **Sensor Integration**: Temperature, humidity, dan RSSI data
- **Power Management**: Deep sleep support untuk battery operation

## 🚀 Quick Start

### Option 1: Complete System Setup

```bash
# 1. Clone repository
git clone https://github.com/rioBMO/Mosq-IOT.git
cd Mosq-IOT

# 2. Setup inference server
cd server
python setup.py
python convert_models.py  # Convert your trained models
python app.py             # Start server

# 3. Setup dashboard (new terminal)
cd ../frontend
npm install
npm start

# 4. Program ESP32-CAM with code in /esp32
```

### Option 2: Dashboard Only (Firebase Mock Data)

```bash
# For dashboard development/testing
npm install
npm start
```

## 🛠️ Tech Stack

### Frontend (React Dashboard)
- **React 18** - UI Framework dengan functional components dan hooks
- **React-Leaflet** - Peta interaktif dan markers
- **Recharts** - Grafik dan visualisasi data
- **TailwindCSS** - Styling dan responsive design
- **Lucide React** - Icons set yang modern
- **Firebase SDK** - Real-time database integration

### Backend (Inference Server)
- **Python Flask** - Web server framework
- **TensorFlow Lite** - ML inference engine
- **OpenCV & Pillow** - Image processing
- **Firebase Admin SDK** - Database integration
- **NumPy** - Numerical computing

### Hardware (ESP32-CAM)
- **Arduino Framework** - ESP32 programming
- **ESP32-CAM Module** - Camera dan WiFi communication
- **DHT22 Sensor** - Temperature dan humidity monitoring
- **HTTP Client** - RESTful API communication

### Database & Storage
- **Firebase Realtime Database** - Real-time data synchronization
- **Firebase Storage** - Image file storage (optional)
- **Local File System** - Server-side image caching

## 📦 Installation & Setup

### Prerequisites
- Node.js 16+ dan npm
- Git

### 1. Clone & Install
```bash
# Clone repository (jika dari Git)
git clone <repository-url>
cd mosq-iot-dashboard

# Install dependencies
npm install
```

### 2. Environment Configuration
Buat file `.env` di root directory:
```bash
# API Configuration
REACT_APP_API_URL=http://localhost:3001/api
REACT_APP_SOCKET_URL=ws://localhost:3001

# Optional: Jika menggunakan MQTT
REACT_APP_MQTT_URL=ws://localhost:1883
```

### 3. Development Server
```bash
# Start development server
npm start

# Application akan berjalan di http://localhost:3000
```

### 4. Production Build
```bash
# Build untuk production
npm run build

# Serve static files
npx serve -s build
```

## 🔧 Konfigurasi

### API Endpoints
Dashboard ini mengharapkan API backend dengan endpoints berikut:

```bash
GET /api/devices              # List semua perangkat
GET /api/devices/:id/history  # History data perangkat
GET /api/stats               # Statistik sistem
PUT /api/devices/:id/config  # Update konfigurasi perangkat
```

### Mock Data
Jika API backend belum tersedia, aplikasi akan menggunakan mock data yang sudah disediakan di `src/api.js`.

### WebSocket Events
Aplikasi listen untuk events berikut:
- `deviceUpdate` - Update data perangkat
- `statsUpdate` - Update statistik sistem
- `deviceAdded` - Perangkat baru ditambahkan
- `deviceRemoved` - Perangkat dihapus

## 📁 Struktur Folder

```
src/
├── components/
│   ├── Dashboard.jsx          # Main dashboard component
│   ├── MapView.jsx           # Peta dengan markers perangkat
│   ├── DeviceDetail.jsx      # Panel detail perangkat
│   ├── DeviceList.jsx        # List perangkat sidebar
│   ├── ConnectionStatus.jsx  # Status koneksi indicator
│   └── Charts/
│       ├── TrendChart.jsx           # Line chart untuk trend
│       └── SpeciesDistributionChart.jsx # Pie chart distribusi
├── hooks/
│   └── useDevices.js         # Custom hook untuk device management
├── api.js                    # API service dan mock data
├── index.css                 # Global styles dengan Tailwind
└── App.js                    # Root component
```

## 🎯 Penggunaan

### 1. Dashboard Overview
- Lihat kartu ringkasan dengan total aedes, tangkapan, dan perangkat aktif
- Monitor suhu dan kelembapan rata-rata
- Cek status koneksi real-time di header

### 2. Peta Interaktif
- Marker hijau = perangkat online
- Marker merah = perangkat offline
- Angka di marker = jumlah aedes terdeteksi
- Klik marker untuk detail dan center peta

### 3. Device Management
- List perangkat di sidebar kanan
- Status online/offline dengan prioritas berdasarkan aedes count
- Klik perangkat untuk detail lengkap

### 4. Detail Device Panel
- **Overview**: Informasi dasar dan metrics
- **Grafik**: Trend 24 jam dan distribusi spesies  
- **Environment**: Data suhu dan kelembapan dengan status

## 🔌 API Integration

### Contoh Response Format

**GET /api/devices**
```json
[
  {
    "id": "TRAP-001",
    "lat": -6.895,
    "lng": 107.633,
    "location": "Gedung A - Lantai 1",
    "status": "online",
    "aedes": 8,
    "total": 15,
    "lastUpdate": "2025-10-04T14:28:00Z",
    "temperature": 28.5,
    "humidity": 75
  }
]
```

**GET /api/devices/TRAP-001/history**
```json
{
  "history": [
    {
      "time": "2025-10-04T00:00:00Z",
      "aedes": 2,
      "other": 3,
      "total": 5
    }
  ]
}
```

## 🎨 Customization

### Warna Theme
Edit `tailwind.config.js` untuk mengubah color scheme:
```javascript
colors: {
  primary: {
    500: '#3b82f6',  // Primary blue
    600: '#2563eb',
  },
  success: '#10b981',  // Green untuk online
  danger: '#ef4444',   // Red untuk offline/aedes
}
```

### Map Tiles
Ganti map provider di `MapView.jsx`:
```javascript
<TileLayer
  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
  // Ganti dengan provider lain seperti Mapbox, Google Maps, dll
/>
```

## 🐛 Troubleshooting

### 1. Map tidak muncul
- Pastikan `leaflet/dist/leaflet.css` ter-import
- Check console untuk error terkait Leaflet

### 2. WebSocket tidak connect
- Aplikasi otomatis fallback ke polling mode
- Check REACT_APP_SOCKET_URL di environment

### 3. Data tidak update
- Check API endpoint availability
- Monitor network tab untuk failed requests
- Click refresh button di header

## 📱 Mobile Responsiveness

Dashboard fully responsive dengan breakpoints:
- **Mobile**: < 768px - Single column, collapsible sidebar
- **Tablet**: 768px - 1024px - Two column layout
- **Desktop**: > 1024px - Full layout dengan sidebar

## 🔒 Security Notes

- Environment variables untuk API URLs
- CORS configuration diperlukan untuk backend
- Consider authentication untuk production deployment

## 📊 Performance

- Lazy loading untuk large device lists
- Optimized re-renders dengan React.memo
- WebSocket connection pooling
- Image optimization untuk map tiles

## 🤝 Contributing

1. Fork repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push branch: `git push origin feature/amazing-feature`
5. Open Pull Request

## 📄 License

MIT License - see LICENSE file for details

## 📞 Support

Untuk support dan questions:
- Email: support@mosq-iot.com
- Documentation: [Link to docs]
- Issues: [GitHub Issues page]