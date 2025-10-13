# MosQ IoT - Sistem Monitoring Nyamuk Aedes

Sistem monitoring perangkap nyamuk berbasis IoT dengan dashboard real-time untuk analisis data dan pemetaan lokasi perangkat.

## Cara Menjalankan

### Dashboard (React)
```bash
npm install
npm start
```
Dashboard akan berjalan di `http://localhost:3000`

### Server Inference (Flask)
```bash
cd server
pip install -r requirements.txt
python app.py
```
Server akan berjalan di `http://10.10.130.129:5000`

## Mengelola User

User credentials tersimpan di Firebase Realtime Database (`/users`).

Untuk menambah atau mengelola user, buka browser console dan gunakan:

```javascript
// Tambah admin baru
userManagement.addAdmin('username', 'password', 'Full Name', 'Organization');

// Tambah pemilik device
userManagement.addPublicUser('MOSQ-004', 'password', 'Owner Name', 'Address', 'Phone');

// Lihat info user
userManagement.getAdmin('admin');
userManagement.getPublicUser('MOSQ-001');

// Lihat contoh lengkap
userManagement.examples();
```

## Fitur

- Peta interaktif dengan marker lokasi perangkat
- Real-time monitoring data tangkapan
- Dashboard analytics dengan grafik trend
- Login berbasis role (Admin & Masyarakat)
- Penambahan device dengan sistem ownership
- Detail device dengan history data

## Tech Stack

- React 18 + TailwindCSS
- Firebase Realtime Database
- Flask + TensorFlow Lite
- Leaflet Maps