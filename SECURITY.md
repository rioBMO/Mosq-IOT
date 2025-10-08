# Security Policy

## Firebase Configuration Security

### ⚠️ Important Security Notice

This project uses Firebase for backend services. **Firebase credentials are sensitive** and should never be committed to version control.

### 🔒 Protected Files

The following files contain sensitive credentials and are protected by `.gitignore`:

- `.env` - Contains actual Firebase API keys and credentials
- `server/.env` - Contains server configuration and API keys
- `server/service-account-key.json` - Firebase Admin SDK credentials

### ✅ Setup Instructions

1. **Copy the example environment file:**
   ```bash
   cp .env.example .env
   ```

2. **Fill in your Firebase credentials:**
   - Get credentials from [Firebase Console](https://console.firebase.google.com)
   - Go to Project Settings → General
   - Copy values to `.env` file

3. **For Server Setup:**
   ```bash
   cd server
   cp .env.example .env
   ```
   - Download service account key from Firebase Console
   - Save as `server/service-account-key.json`

### 🛡️ Security Best Practices

#### 1. **Firebase Security Rules**
Ensure your Firebase Realtime Database has proper security rules:

```json
{
  "rules": {
    ".read": "auth != null",
    ".write": "auth != null",
    "classifications": {
      ".read": true,
      ".write": "auth != null"
    }
  }
}
```

#### 2. **API Key Restrictions**
In Firebase Console → Project Settings → API Keys:
- Set **Application restrictions** (HTTP referrers)
- Set **API restrictions** (specific APIs only)

#### 3. **Firebase App Check** (Recommended)
Enable App Check to prevent unauthorized API calls:
- Go to Firebase Console → App Check
- Register your app
- Add App Check SDK to your application

### 🚨 What to Do If Credentials Are Exposed

If you accidentally commit credentials:

1. **Revoke the exposed credentials immediately**
   - Firebase Console → Project Settings → Service Accounts
   - Generate new credentials

2. **Remove from git history:**
   ```bash
   git filter-branch --force --index-filter \
     "git rm --cached --ignore-unmatch .env" \
     --prune-empty --tag-name-filter cat -- --all
   ```

3. **Force push (if needed):**
   ```bash
   git push origin --force --all
   ```

4. **Update `.env` with new credentials**

### 📝 Environment Variables Reference

#### Dashboard (.env)
```bash
REACT_APP_FIREBASE_API_KEY=your_api_key
REACT_APP_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
REACT_APP_FIREBASE_DATABASE_URL=https://your-project.firebasedatabase.app
REACT_APP_FIREBASE_PROJECT_ID=your_project_id
REACT_APP_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
REACT_APP_FIREBASE_APP_ID=your_app_id
REACT_APP_FIREBASE_MEASUREMENT_ID=your_measurement_id
```

#### Server (server/.env)
```bash
API_KEY=your_server_api_key
MODEL_PATH=models/dbd_classifier.tflite
FIREBASE_CRED_PATH=service-account-key.json
FIREBASE_DB_URL=https://your-project.firebasedatabase.app
```

### 📧 Reporting Security Issues

If you discover a security vulnerability, please email:
- **Email**: security@your-domain.com
- **Do not** open a public issue

### ✅ Security Checklist

Before deploying to production:

- [ ] All credentials are in `.env` files (not in code)
- [ ] `.env` files are in `.gitignore`
- [ ] Firebase Security Rules are properly configured
- [ ] API Key restrictions are set
- [ ] Firebase App Check is enabled (recommended)
- [ ] Service account keys are stored securely
- [ ] Regular credential rotation schedule is established

---

**Last Updated**: October 8, 2025
