import { ref, set, push, get, onValue, off } from 'firebase/database';
import { ref as storageRef, uploadBytes, getDownloadURL } from 'firebase/storage';
import { rtdb, storage } from './config';

/**
 * Firebase Database Service untuk MosQ IoT
 * Handles Realtime Database operations untuk captures dan stats
 */
class FirebaseService {
  
  // ===== CAPTURES OPERATIONS =====
  
  /**
   * Create new capture record
   */
  async createCapture(captureData) {
    try {
      const capturesRef = ref(rtdb, 'captures');
      const newCaptureRef = push(capturesRef);
      
      const capture = {
        id: newCaptureRef.key,
        device_id: captureData.device_id,
        image_path: captureData.image_path,
        temperature: captureData.temperature,
        humidity: captureData.humidity,
        status: captureData.status || 'pending', // Allow custom status for mock data
        label: captureData.label || null,
        confidence: captureData.confidence || null,
        created_at: captureData.created_at || Date.now(),
        predicted_at: captureData.predicted_at || null
      };
      
      await set(newCaptureRef, capture);
      return capture;
    } catch (error) {
      console.error('Error creating capture:', error);
      throw error;
    }
  }
  
  /**
   * Update capture with ML prediction result
   */
  async updateCaptureWithPrediction(captureId, predictionData) {
    try {
      const captureRef = ref(rtdb, `captures/${captureId}`);
      
      const updates = {
        status: 'predicted',
        label: predictionData.label, // 'aedes' atau 'non_aedes'
        confidence: predictionData.confidence,
        predicted_at: Date.now()
      };
      
      await set(captureRef, updates);
      
      // Update stats setelah prediction
      await this.updateSystemStats();
      
      return updates;
    } catch (error) {
      console.error('Error updating capture with prediction:', error);
      throw error;
    }
  }
  
  /**
   * Get captures with real-time listener
   */
  subscribeToCaptures(callback, limit = 50) {
    const capturesRef = ref(rtdb, 'captures');
    
    // Setup listener untuk real-time updates
    const unsubscribe = onValue(capturesRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        // Convert object to array dan sort by created_at (descending)
        const captures = Object.values(data)
          .sort((a, b) => b.created_at - a.created_at)
          .slice(0, limit);
        
        callback(captures);
      } else {
        callback([]);
      }
    });
    
    return () => off(capturesRef, 'value', unsubscribe);
  }
  
  // ===== STATS OPERATIONS =====
  
  /**
   * Calculate and update system statistics
   */
  async updateSystemStats() {
    try {
      const capturesRef = ref(rtdb, 'captures');
      const snapshot = await get(capturesRef);
      
      if (!snapshot.exists()) {
        return;
      }
      
      const captures = Object.values(snapshot.val());
      
      // Calculate stats
      const totalCaptures = captures.length;
      const aedesCount = captures.filter(c => c.label === 'aedes').length;
      const nonAedesCount = captures.filter(c => c.label === 'non_aedes').length;
      const aedesPercentage = totalCaptures > 0 ? (aedesCount / totalCaptures) * 100 : 0;
      
      // Calculate environmental averages dari yang ada temperature/humidity
      const environmentalData = captures.filter(c => c.temperature && c.humidity);
      const avgTemperature = environmentalData.length > 0 
        ? environmentalData.reduce((sum, c) => sum + c.temperature, 0) / environmentalData.length 
        : 0;
      const avgHumidity = environmentalData.length > 0 
        ? environmentalData.reduce((sum, c) => sum + c.humidity, 0) / environmentalData.length 
        : 0;
      
      const stats = {
        total_captures: totalCaptures,
        aedes_count: aedesCount,
        non_aedes_count: nonAedesCount,
        aedes_percentage: Math.round(aedesPercentage * 10) / 10,
        avg_temperature: Math.round(avgTemperature * 10) / 10,
        avg_humidity: Math.round(avgHumidity * 10) / 10,
        last_updated: Date.now()
      };
      
      // Update stats di database
      const statsRef = ref(rtdb, 'stats');
      await set(statsRef, stats);
      
      return stats;
    } catch (error) {
      console.error('Error updating system stats:', error);
      throw error;
    }
  }
  
  /**
   * Subscribe to stats real-time updates
   */
  subscribeToStats(callback) {
    const statsRef = ref(rtdb, 'stats');
    
    const unsubscribe = onValue(statsRef, (snapshot) => {
      const stats = snapshot.val();
      if (stats) {
        callback(stats);
      } else {
        // Initialize default stats jika belum ada
        const defaultStats = {
          total_captures: 0,
          aedes_count: 0,
          non_aedes_count: 0,
          aedes_percentage: 0,
          avg_temperature: 0,
          avg_humidity: 0,
          last_updated: Date.now()
        };
        set(statsRef, defaultStats);
        callback(defaultStats);
      }
    });
    
    return () => off(statsRef, 'value', unsubscribe);
  }
  
  // ===== STORAGE OPERATIONS =====
  
  /**
   * Upload image to Firebase Storage
   */
  async uploadImage(file, deviceId) {
    try {
      const timestamp = Date.now();
      const filename = `${deviceId}_${timestamp}.jpg`;
      const imageRef = storageRef(storage, `images/${deviceId}/${filename}`);
      
      // Upload file
      const snapshot = await uploadBytes(imageRef, file);
      
      // Get download URL
      const downloadURL = await getDownloadURL(snapshot.ref);
      
      return {
        path: snapshot.ref.fullPath,
        url: downloadURL,
        filename: filename
      };
    } catch (error) {
      console.error('Error uploading image:', error);
      throw error;
    }
  }
  
  /**
   * Get image download URL
   */
  async getImageUrl(imagePath) {
    try {
      const imageRef = storageRef(storage, imagePath);
      const url = await getDownloadURL(imageRef);
      return url;
    } catch (error) {
      console.error('Error getting image URL:', error);
      throw error;
    }
  }
  
  // ===== TEST/MOCK OPERATIONS =====
  
  /**
   * Create mock data untuk testing
   */
  async createMockData() {
    try {
      console.log('Creating mock data...');
      
      // Clear existing data first
      const capturesRef = ref(rtdb, 'captures');
      await set(capturesRef, null);
      
      const mockCaptures = [
        {
          device_id: 'MOSQ-001',
          image_path: 'images/MOSQ-001/mock_001.jpg',
          temperature: 28.5,
          humidity: 75.0,
          status: 'predicted',
          label: 'aedes',
          confidence: 0.95,
          created_at: Date.now() - 3600000, // 1 hour ago
          predicted_at: Date.now() - 3500000
        },
        {
          device_id: 'MOSQ-002',
          image_path: 'images/MOSQ-002/mock_002.jpg',
          temperature: 27.9,
          humidity: 72.0,
          status: 'predicted',
          label: 'non_aedes',
          confidence: 0.87,
          created_at: Date.now() - 1800000, // 30 minutes ago
          predicted_at: Date.now() - 1700000
        },
        {
          device_id: 'MOSQ-001',
          image_path: 'images/MOSQ-001/mock_003.jpg',
          temperature: 29.2,
          humidity: 78.0,
          status: 'pending',
          label: null,
          confidence: null,
          created_at: Date.now() - 300000, // 5 minutes ago
          predicted_at: null
        },
        {
          device_id: 'MOSQ-003',
          image_path: 'images/MOSQ-003/mock_004.jpg',
          temperature: 26.8,
          humidity: 68.0,
          status: 'predicted',
          label: 'aedes',
          confidence: 0.92,
          created_at: Date.now() - 600000, // 10 minutes ago
          predicted_at: Date.now() - 580000
        },
        {
          device_id: 'MOSQ-002',
          image_path: 'images/MOSQ-002/mock_005.jpg',
          temperature: 30.1,
          humidity: 82.0,
          status: 'predicted',
          label: 'non_aedes',
          confidence: 0.78,
          created_at: Date.now() - 900000, // 15 minutes ago
          predicted_at: Date.now() - 860000
        }
      ];
      
      // Create mock captures
      for (const mockCapture of mockCaptures) {
        await this.createCapture(mockCapture);
        console.log(`Created capture: ${mockCapture.device_id} - ${mockCapture.label}`);
      }
      
      // Update stats
      await this.updateSystemStats();
      
      console.log('Mock data created successfully!');
    } catch (error) {
      console.error('Error creating mock data:', error);
      throw error;
    }
  }
}

export default new FirebaseService();