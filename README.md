# MosQ IoT Dashboard

Dashboard React untuk sistem IoT MosQ - monitoring perangkap nyamuk Aedes dengan fitur real-time, peta interaktif, dan analisis data.

## 🚀 Fitur Utama

- **Peta Interaktif**: Menampilkan lokasi semua perangkat dengan marker status online/offline
- **Real-time Updates**: WebSocket connection dengan fallback polling otomatis
- **Dashboard Analytics**: Kartu ringkasan dengan statistik total aedes, tangkapan, dan data lingkungan
- **Detail Device**: Panel slide-in dengan grafik trend dan distribusi spesies
- **Responsive Design**: Optimized untuk desktop dan mobile
- **Status Connection**: Indikator koneksi real-time dan status sistem

## 🛠️ Tech Stack

- **React 18** - UI Framework dengan functional components dan hooks
- **React-Leaflet** - Peta interaktif dan markers
- **Recharts** - Grafik dan visualisasi data
- **TailwindCSS** - Styling dan responsive design
- **Lucide React** - Icons set yang modern
- **Axios** - HTTP client untuk API calls
- **Socket.io-client** - Real-time communication
- **PostCSS & Autoprefixer** - CSS processing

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