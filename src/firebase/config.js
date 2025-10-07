import { initializeApp } from 'firebase/app';
import { getDatabase } from 'firebase/database';
import { getStorage } from 'firebase/storage';

// Firebase configuration - Updated with actual project data
const firebaseConfig = {
  apiKey: "AIzaSyBrY5LSuv407pbEegqJ89XQ9Rq8rKH1lic",
  authDomain: "mosq-iot.firebaseapp.com", 
  databaseURL: "https://mosq-iot-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "mosq-iot",
  storageBucket: "mosq-iot.firebasestorage.app",
  messagingSenderId: "291648079393",
  appId: "1:291648079393:web:c7ddcaa13d653172290560",
  measurementId: "G-5J241PPMLZ"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Realtime Database and get a reference to the service
export const rtdb = getDatabase(app);

// Initialize Cloud Storage and get a reference to the service  
export const storage = getStorage(app);

export default app;