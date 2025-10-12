# Role-Based Authentication - MosQ IoT Dashboard

## 📋 Overview

Sistem autentikasi berbasis role dengan 2 tipe user:
1. **Admin (Dinas Kesehatan)** - Full access ke semua fitur
2. **Public (Masyarakat Umum)** - Limited access, hanya bisa manage 1 device

## 👥 User Roles

### 1. Admin (Dinas Kesehatan)
**Login menggunakan:** Username & Password

**Permissions:**
- ✅ Lihat semua device di peta dan list
- ✅ Tambah device tanpa batas
- ✅ Edit konfigurasi device
- ✅ Hapus device
- ✅ Lihat semua statistik sistem
- ✅ Export data
- ✅ Full dashboard access

**Demo Credentials:**
```
Username: admin
Password: admin123
```

### 2. Public User (Masyarakat Umum)
**Login menggunakan:** Device ID & Password (tertera di alat MosQ)

**Permissions:**
- ✅ Lihat semua device di peta (tapi tidak bisa edit)
- ✅ Daftarkan 1 alat MosQ milik sendiri
- ✅ Lihat detail device milik sendiri
- ✅ Lihat statistik global
- ❌ Tidak bisa tambah device lebih dari 1
- ❌ Tidak bisa edit/hapus device
- ❌ Tidak bisa export data

**Demo Device IDs:**
```
Device ID: MOSQ-001
Password: device001
Owner: Budi Santoso
Address: Jl. Merdeka No. 123

Device ID: MOSQ-002
Password: device002
Owner: Siti Nurhaliza
Address: Jl. Sudirman No. 45

Device ID: MOSQ-003
Password: device003
Owner: Ahmad Rizki
Address: Jl. Gatot Subroto No. 67
```

## 🔄 User Flow

### Admin Login Flow
```
1. Buka http://localhost:3000
2. Pilih tab "Admin"
3. Input username & password
4. Click "Login sebagai Admin"
   → Success: Redirect ke dashboard dengan full access
   → Failed: Error message "Username atau password salah"
```

### Public User Login Flow
```
1. Buka http://localhost:3000
2. Pilih tab "Masyarakat"
3. Input Device ID (tertera di label alat)
4. Input password (tertera di label alat)
5. Click "Login sebagai Masyarakat"
   → Success: Redirect ke dashboard dengan limited access
   → Failed: Error message "Device ID atau password salah"
```

## 🎨 UI Indicators

### Login Page
- **Admin Tab**: Blue theme dengan icon Shield
- **Masyarakat Tab**: Green theme dengan icon Users
- Different demo credentials untuk setiap role

### Dashboard Header
- **Admin Badge**: Blue background, "👔 Admin" text
- **Public Badge**: Green background, "👤 Masyarakat • MOSQ-XXX" text

### Device List
- **Public User**: Device milik mereka highlighted dengan:
  - Green background
  - Green left border
  - Badge "🏠 Alat Saya"
  
- **Other Devices**: Normal display tapi masih visible

### Add Device Button
- **Admin**: Always enabled, "Tambah MosQ Trap"
- **Public (No Device)**: Enabled, "Daftarkan Alat"
- **Public (Has Device)**: Disabled, "Alat Terdaftar" dengan tooltip message

### Add Device Modal
- **Admin**: Device ID field editable
- **Public**: Device ID auto-filled dan disabled (sesuai login Device ID)

## 🔧 Technical Implementation

### Files Created/Modified

**New Files:**
- `src/hooks/useUserPermissions.js` - Permission management hook

**Modified Files:**
- `src/context/AuthContext.jsx` - Added role system & loginAsPublic()
- `src/components/Login.jsx` - Dual login forms (admin/public)
- `src/components/Dashboard.jsx` - Role-based UI & permissions
- `src/components/DeviceList.jsx` - Ownership indicators
- `src/components/AddDeviceModal.jsx` - Auto-fill device ID untuk public

### Key Components

#### AuthContext
```javascript
{
  user: {
    username: string,
    name: string,
    role: 'admin' | 'public',
    deviceId: string, // only for public users
    organization: string
  },
  login: (username, password) => boolean,
  loginAsPublic: (deviceId, password) => boolean,
  logout: () => void,
  isAuthenticated: boolean,
  isAdmin: boolean,
  isPublic: boolean
}
```

#### useUserPermissions Hook
```javascript
{
  canViewAllDevices: boolean,
  canAddDevice: boolean,
  canEditDevice: boolean,
  canDeleteDevice: boolean,
  canViewStats: boolean,
  canExportData: boolean,
  isOwner: (deviceId) => boolean,
  getVisibleDevices: () => Device[],
  getOwnDevices: () => Device[],
  canAddMoreDevices: () => boolean,
  getAddDeviceBlockMessage: () => string | null
}
```

## 🧪 Testing Scenarios

### Test Admin Access
1. Login sebagai admin
2. ✅ Bisa lihat semua device
3. ✅ Button "Tambah MosQ Trap" enabled
4. ✅ Bisa add multiple devices
5. ✅ Device ID field editable di modal

### Test Public User - No Device
1. Login dengan MOSQ-001/device001
2. ✅ Bisa lihat semua device di peta
3. ✅ Button "Daftarkan Alat" enabled
4. ✅ Click button, modal terbuka
5. ✅ Device ID auto-filled dengan "MOSQ-001" dan disabled
6. ✅ Add device berhasil
7. ✅ Device ditampilkan dengan badge "Alat Saya"
8. ✅ Button berubah jadi "Alat Terdaftar" (disabled)

### Test Public User - Has Device
1. Login dengan MOSQ-002/device002
2. Assume MOSQ-002 sudah terdaftar di sistem
3. ✅ Bisa lihat semua device
4. ✅ Device MOSQ-002 highlighted dengan badge "Alat Saya"
5. ❌ Button "Alat Terdaftar" disabled
6. ✅ Hover tooltip: "Anda sudah mendaftarkan 1 alat..."

### Test Public User Restrictions
1. Login sebagai public user
2. ❌ Tidak ada option edit device
3. ❌ Tidak ada option delete device
4. ❌ Tidak bisa add device kedua
5. ✅ Bisa klik device lain untuk lihat detail (read-only)

## 🔐 Security Notes

**Current Implementation (Demo):**
- Credentials hardcoded di frontend (DEMO_USERS, DEMO_DEVICE_IDS)
- Device IDs validated against static array
- No backend validation

**For Production:**

### Backend API Required
```
POST /api/auth/login
Body: { username, password }
Response: { token, user: { id, name, role, ... } }

POST /api/auth/login-device
Body: { deviceId, password }
Response: { token, user: { deviceId, name, role: 'public', ... } }

GET /api/devices
Headers: { Authorization: Bearer <token> }
Response: Device[] (filtered by user role)

POST /api/devices
Headers: { Authorization: Bearer <token> }
Body: { deviceId, location, ... }
Validation: 
  - If role=public: check user.deviceId === body.deviceId
  - If role=public: check user doesn't have existing device
```

### Database Schema
```sql
-- Users table (Admin)
CREATE TABLE users (
  id UUID PRIMARY KEY,
  username VARCHAR UNIQUE,
  password_hash VARCHAR, -- bcrypt hash
  name VARCHAR,
  role VARCHAR DEFAULT 'admin',
  organization VARCHAR,
  created_at TIMESTAMP
);

-- Devices table
CREATE TABLE devices (
  id VARCHAR PRIMARY KEY, -- MOSQ-XXX
  password_hash VARCHAR, -- for public access
  owner_name VARCHAR,
  owner_address VARCHAR,
  user_id UUID REFERENCES users(id), -- null untuk unregistered
  lat DECIMAL,
  lng DECIMAL,
  status VARCHAR,
  created_at TIMESTAMP
);
```

### Security Improvements
1. **JWT Authentication**: Replace localStorage with httpOnly cookies
2. **Password Hashing**: bcrypt for all passwords
3. **Rate Limiting**: Prevent brute force attacks
4. **Device Validation**: Check device exists before allowing registration
5. **Ownership Verification**: Backend validates deviceId matches user
6. **HTTPS Only**: Encrypt all communications
7. **CORS**: Restrict API access to known origins

## 📊 Permission Matrix

| Feature | Admin | Public (No Device) | Public (Has Device) |
|---------|-------|-------------------|---------------------|
| View All Devices | ✅ | ✅ | ✅ |
| Add Device | ✅ Unlimited | ✅ Max 1 | ❌ Already at limit |
| Edit Device | ✅ All | ❌ | ❌ |
| Delete Device | ✅ All | ❌ | ❌ |
| View Stats | ✅ | ✅ Global only | ✅ Global only |
| Export Data | ✅ | ❌ | ❌ |
| Device Ownership | All | None yet | Own device |

## 🎯 Use Cases

### Use Case 1: Dinas Kesehatan Monitoring
**Actor**: Admin from Dinas Kesehatan
**Goal**: Monitor semua alat MosQ di wilayah mereka

1. Login dengan admin credentials
2. Dashboard shows all registered devices on map
3. Can see statistics across all devices
4. Can add new devices for deployment
5. Can monitor device health and performance

### Use Case 2: Masyarakat Register Alat Baru
**Actor**: Public user who just bought MosQ device
**Goal**: Daftarkan alat mereka ke sistem

1. Beli alat MosQ Trap
2. Dapat label dengan Device ID & Password (e.g., MOSQ-001/device001)
3. Buka dashboard web
4. Login dengan Device ID & Password
5. Click "Daftarkan Alat"
6. Click lokasi di peta
7. Submit → Device terdaftar
8. Bisa lihat device mereka di peta dengan badge "Alat Saya"
9. Bisa lihat data tangkapan nyamuk di lokasi mereka

### Use Case 3: Masyarakat Monitoring Alat
**Actor**: Public user dengan alat sudah terdaftar
**Goal**: Lihat performa alat mereka dan bandingkan dengan area lain

1. Login dengan Device ID
2. Device mereka highlighted dengan badge hijau
3. Click device untuk lihat detail
4. Lihat grafik trend tangkapan
5. Lihat perbandingan dengan device lain di peta
6. Monitor suhu & kelembapan di lokasi mereka

## 🚀 Future Enhancements

1. **Email Notifications**: Kirim notifikasi ke public user jika device offline
2. **Device Alerts**: Warning jika deteksi Aedes tinggi di area mereka
3. **Community Features**: Public users bisa share tips atau info
4. **Multiple Devices**: Option untuk upgrade account untuk add lebih dari 1 device
5. **QR Code Login**: Scan QR code di alat untuk instant login
6. **Mobile App**: Native app untuk masyarakat umum
7. **Device Sharing**: Public user bisa share view-only access ke tetangga
8. **Gamification**: Points/badges untuk public users yang rajin maintain device

---

**Created**: October 2025  
**Version**: 2.0.0  
**Status**: ✅ Fully Implemented
