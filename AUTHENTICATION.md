# Fitur Autentikasi - MosQ IoT Dashboard

## 📋 Overview

Sistem autentikasi sederhana berbasis username & password untuk melindungi akses ke dashboard MosQ IoT.

## 🔐 Cara Kerja

### 1. **Login Page** (`/login`)
- Halaman pertama yang muncul saat mengakses aplikasi
- Form input username dan password
- Validasi credentials
- Redirect ke dashboard setelah login berhasil

### 2. **Protected Routes**
- Dashboard hanya bisa diakses setelah login
- Auto-redirect ke login jika belum authenticated
- Session tersimpan di localStorage (tetap login meskipun refresh)

### 3. **Logout**
- Tombol logout di header dashboard
- Menghapus session dan redirect ke login

## 👥 Demo Credentials

Untuk testing, gunakan credentials berikut:

| Username | Password | Nama |
|----------|----------|------|
| `admin` | `admin123` | Administrator |
| `user` | `user123` | User |

## 📂 File Structure

```
src/
├── components/
│   ├── Login.jsx              # Komponen halaman login
│   ├── ProtectedRoute.jsx     # HOC untuk protected routes
│   └── Dashboard.jsx          # Dashboard dengan logout button
├── context/
│   └── AuthContext.jsx        # Context untuk auth state management
└── App.js                     # Routing setup
```

## 🔧 Technical Details

### AuthContext
- Manages authentication state (user, isAuthenticated)
- Provides login() and logout() functions
- Stores session in localStorage
- Auto-restore session on page refresh

### Protected Route
- Wraps protected components/pages
- Checks authentication status
- Shows loading state while checking
- Redirects to login if not authenticated

### Login Flow
```
User enters credentials
    ↓
login() validates against DEMO_USERS
    ↓
Success: Store user in state & localStorage
    ↓
Navigate to /dashboard
    ↓
ProtectedRoute checks auth
    ↓
Render Dashboard
```

### Logout Flow
```
User clicks logout button
    ↓
logout() clears state & localStorage
    ↓
Navigate to /login
```

## 🚀 Usage

### Access Login
```
http://localhost:3000
http://localhost:3000/login
```

### Access Dashboard (Protected)
```
http://localhost:3000/dashboard
```
⚠️ Will redirect to login if not authenticated

## 🔄 Routes

| Path | Component | Protected | Description |
|------|-----------|-----------|-------------|
| `/` | - | No | Redirect to `/login` |
| `/login` | Login | No | Login page |
| `/dashboard` | Dashboard | Yes | Main dashboard (requires auth) |
| `*` | - | No | Catch-all, redirect to `/login` |

## 🎨 UI Features

### Login Page
- ✅ Modern gradient background
- ✅ Centered login card
- ✅ Icon inputs (User, Lock)
- ✅ Error messages dengan icon
- ✅ Loading state saat login
- ✅ Demo credentials info box
- ✅ Responsive design

### Dashboard Header
- ✅ User name display dengan icon
- ✅ Logout button dengan tooltip
- ✅ Smooth hover effects

## 🔒 Security Notes

**IMPORTANT:** Ini adalah implementasi demo untuk development!

**Untuk Production:**
1. ❌ Jangan hardcode credentials di frontend
2. ✅ Gunakan backend API untuk authentication
3. ✅ Implement JWT atau session tokens
4. ✅ Hash passwords di backend
5. ✅ Add HTTPS
6. ✅ Implement rate limiting
7. ✅ Add password reset functionality
8. ✅ Add multi-factor authentication (optional)

## 📝 Customization

### Add New Users
Edit `src/context/AuthContext.jsx`:
```javascript
const DEMO_USERS = [
  { username: 'admin', password: 'admin123', name: 'Administrator' },
  { username: 'user', password: 'user123', name: 'User' },
  // Add more users here
  { username: 'newuser', password: 'pass123', name: 'New User' },
];
```

### Change Session Storage
Ganti localStorage dengan sessionStorage (logout saat close browser):
```javascript
// AuthContext.jsx
// Change all:
localStorage.getItem() → sessionStorage.getItem()
localStorage.setItem() → sessionStorage.setItem()
localStorage.removeItem() → sessionStorage.removeItem()
```

## 🧪 Testing

1. **Test Login Success:**
   - Buka http://localhost:3000
   - Input: admin / admin123
   - Expect: Redirect ke dashboard

2. **Test Login Failed:**
   - Input: wrong / credentials
   - Expect: Error message "Username atau password salah"

3. **Test Protected Route:**
   - Logout dari dashboard
   - Try access: http://localhost:3000/dashboard
   - Expect: Auto-redirect ke /login

4. **Test Session Persistence:**
   - Login dengan valid credentials
   - Refresh page (F5)
   - Expect: Tetap di dashboard (tidak logout)

5. **Test Logout:**
   - Click logout button di header
   - Expect: Redirect ke login page

## 🎉 Features Checklist

- ✅ Login dengan username & password (no email)
- ✅ Protected dashboard route
- ✅ Session persistence (localStorage)
- ✅ Logout functionality
- ✅ User display di header
- ✅ FirebaseTest component disabled (removed from routes)
- ✅ Modern UI dengan animations
- ✅ Error handling
- ✅ Loading states
- ✅ Responsive design

## 🔄 Migration Notes

### Firebase Test Disabled
- FirebaseTest component sudah tidak ada di routing
- Masih bisa diakses secara manual jika diperlukan untuk debugging
- File masih ada di `src/components/FirebaseTest.jsx`

### Breaking Changes
- Root path (`/`) sekarang redirect ke `/login` bukan dashboard
- Dashboard tidak bisa diakses tanpa login
- Semua paths yang tidak ada akan redirect ke `/login`

---

**Created:** October 2025  
**Author:** MosQ IoT Team  
**Version:** 1.0.0
