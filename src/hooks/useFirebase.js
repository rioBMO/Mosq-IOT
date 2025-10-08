import { useState, useEffect } from 'react';
import firebaseService from '../firebase/database';

/**
 * Custom hook untuk Firebase operations
 */
export const useFirebaseStats = () => {
  const [stats, setStats] = useState({
    total_captures: 0,
    dbd_count: 0,
    non_dbd_count: 0,
    dbd_percentage: 0,
    // Backward compatibility
    aedes_count: 0,
    non_aedes_count: 0,
    aedes_percentage: 0,
    avg_temperature: 0,
    avg_humidity: 0,
    last_updated: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    try {
      // Subscribe to real-time stats updates
      const unsubscribe = firebaseService.subscribeToStats((newStats) => {
        setStats(newStats);
        setLoading(false);
      });

      // Also listen to classifications to auto-update stats
      const unsubscribeClassifications = firebaseService.subscribeToClassifications((classifications) => {
        if (classifications.length > 0) {
          // Trigger stats recalculation when classifications change
          firebaseService.updateSystemStats().catch(err => {
            console.error('Failed to update stats:', err);
          });
        }
      });

      return () => {
        if (unsubscribe) unsubscribe();
        if (unsubscribeClassifications) unsubscribeClassifications();
      };
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }, []);

  return { stats, loading, error };
};

export const useFirebaseCaptures = (limit = 50) => {
  const [captures, setCaptures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    try {
      // Subscribe to real-time captures updates
      const unsubscribe = firebaseService.subscribeToCaptures((newCaptures) => {
        setCaptures(newCaptures);
        setLoading(false);
      }, limit);

      return () => {
        if (unsubscribe) unsubscribe();
      };
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }, [limit]);

  return { captures, loading, error };
};

/**
 * Hook untuk upload operations
 */
export const useFirebaseUpload = () => {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState(null);

  const uploadCapture = async (file, deviceId, temperature, humidity) => {
    try {
      setUploading(true);
      setUploadError(null);
      
      // Upload image ke Storage
      const imageResult = await firebaseService.uploadImage(file, deviceId);
      
      // Create capture record di Database
      const captureData = {
        device_id: deviceId,
        image_path: imageResult.path,
        temperature: parseFloat(temperature),
        humidity: parseFloat(humidity)
      };
      
      const capture = await firebaseService.createCapture(captureData);
      
      return { capture, imageUrl: imageResult.url };
    } catch (error) {
      setUploadError(error.message);
      throw error;
    } finally {
      setUploading(false);
    }
  };

  return { uploadCapture, uploading, uploadError };
};

export default {
  useFirebaseStats,
  useFirebaseCaptures,
  useFirebaseUpload
};