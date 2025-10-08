import { useState, useEffect, useCallback } from 'react';
import firebaseService from '../firebase/database';
import { useFirebaseStats } from './useFirebase';

/**
 * Custom hook for managing device data  // Return data dalam format yang sama dengan useDevices original
  const totalDBD = devices.reduce((sum, device) => sum + (device.dbd || 0), 0);
  console.log('📊 Final DBD calculation:', {
    devices: devices.map(d => ({ id: d.id, dbd: d.dbd })),
    totalDBD
  });

  return {an Firebase integration
 * Updated untuk menggunakan Firebase Realtime Database
 */
const useDevicesFirebase = () => {
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [connectionStatus, setConnectionStatus] = useState('connecting');
  const [lastUpdate, setLastUpdate] = useState(null);
  
  // Use Firebase stats hook
  const { stats: systemStats, loading: statsLoading } = useFirebaseStats();

  /**
   * Transform Firebase captures data to devices format untuk Dashboard
   */
  const transformCaptureToDevices = useCallback((captures) => {
    if (!captures || captures.length === 0) {
      console.log('❌ No captures data received');
      return [];
    }
    
    console.log('✅ Captures received:', captures.length);
    
    // Group captures by device_id
    const deviceGroups = captures.reduce((acc, capture) => {
      const deviceId = capture.device_id;
      if (!acc[deviceId]) {
        acc[deviceId] = [];
      }
      acc[deviceId].push(capture);
      return acc;
    }, {});

    // Transform to devices format
    const devicesData = Object.entries(deviceGroups).map(([deviceId, deviceCaptures]) => {
      // Get latest capture untuk environmental data
      const latestCapture = deviceCaptures
        .sort((a, b) => b.created_at - a.created_at)[0];

      // Calculate counts - support both 'aedes' and 'dbd' labels
      const aedesCount = deviceCaptures.filter(c => 
        c.label === 'aedes' || c.label === 'dbd'
      ).length;
      const totalCount = deviceCaptures.length;
      
      if (aedesCount > 0) {
        console.log(`✅ Device ${deviceId}: ${aedesCount} DBD dari ${totalCount} total`);
      }

      // Mock location data (nanti bisa dari database terpisah)
      const mockLocations = {
        'MOSQ-001': { lat: -6.895000, lng: 107.633000, location: 'Gedung A - Lantai 1 - Area Lobby' },
        'MOSQ-002': { lat: -6.896000, lng: 107.634000, location: 'Gedung B - Lantai 2 - Area Kantin' },
        'MOSQ-003': { lat: -6.897000, lng: 107.635000, location: 'Gedung C - Lantai 3 - Area Meeting' },
        'MOSQ-004': { lat: -6.898000, lng: 107.636000, location: 'Gedung D - Lantai 1 - Area Koridor' },
        'MOSQ-005': { lat: -6.899000, lng: 107.637000, location: 'Gedung E - Lantai 2 - Area Lab' }
      };

      const location = mockLocations[deviceId] || {
        lat: -6.895000 + Math.random() * 0.01,
        lng: 107.633000 + Math.random() * 0.01,
        location: `${deviceId} Location`
      };

      return {
        id: deviceId,
        lat: location.lat,
        lng: location.lng,
        location: location.location,
        status: 'online', // Assume online jika ada data recent
        dbd: aedesCount, // For dashboard summary
        aedes: aedesCount, // For DeviceList component
        total: totalCount,
        temperature: latestCapture?.temperature || 0,
        humidity: latestCapture?.humidity || 0,
        lastUpdate: latestCapture ? new Date(latestCapture.created_at).toISOString() : '',
        isNew: false
      };
    });

    console.log('🔄 Transformed devices:', devicesData.map(d => ({ 
      id: d.id, 
      dbd: d.dbd, 
      aedes: d.aedes, 
      total: d.total 
    })));

    return devicesData;
  }, []);

  /**
   * Load devices dari Firebase captures
   */
  const loadDevices = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      setConnectionStatus('connecting');

      // Subscribe to CLASSIFICATIONS (from inference server) instead of captures
      const unsubscribe = firebaseService.subscribeToClassifications(async (classifications) => {
        console.log('Firebase classifications received:', classifications.length);
        
        // AUTO MOCK DATA DISABLED
        // Uncomment below to auto-create sample data when Firebase is empty
        // if (classifications.length === 0) {
        //   console.log('No data found, creating mock data...');
        //   try {
        //     await firebaseService.createMockData();
        //     console.log('Mock data created successfully');
        //   } catch (error) {
        //     console.error('Error creating mock data:', error);
        //   }
        //   return;
        // }
        
        if (classifications.length > 0) {
          const devicesData = transformCaptureToDevices(classifications);
          setDevices(devicesData);
          setConnectionStatus('connected');
          setLastUpdate(new Date().toISOString());
        } else {
          // No data yet, set empty state
          console.log('✅ Firebase connected - No data yet (waiting for real classifications)');
          setDevices([]);
          setConnectionStatus('connected');
        }
        
        setLoading(false);
      });

      return unsubscribe;
    } catch (err) {
      console.error('Error loading devices from Firebase:', err);
      setError(err.message || 'Failed to load devices');
      setConnectionStatus('error');
      setLoading(false);
    }
  }, [transformCaptureToDevices]);

  /**
   * Add new device (placeholder - nanti implement device management)
   */
  const addDevice = useCallback(async (deviceData) => {
    try {
      console.log('Adding device:', deviceData);
      
      // For now, create a mock capture untuk device baru
      const mockCapture = {
        device_id: deviceData.id,
        image_path: `images/${deviceData.id}/welcome.jpg`,
        temperature: 25.0,
        humidity: 60.0,
        status: 'pending',
        label: null,
        confidence: null
      };

      await firebaseService.createCapture(mockCapture);
      setLastUpdate(new Date().toISOString());
      
      return deviceData;
    } catch (err) {
      console.error('Error adding device:', err);
      setError(err.message || 'Failed to add device');
      throw err;
    }
  }, []);

  /**
   * Refresh data manually
   */
  const refreshData = useCallback(async () => {
    console.log('Refreshing Firebase data...');
    // Force stats recalculation
    await firebaseService.updateSystemStats();
    setLastUpdate(new Date().toISOString());
  }, []);

  /**
   * Initialize Firebase connection
   */
  useEffect(() => {
    let unsubscribe = null;

    const initializeFirebase = async () => {
      try {
        console.log('Initializing Firebase devices connection...');
        unsubscribe = await loadDevices();
      } catch (err) {
        console.error('Failed to initialize Firebase devices:', err);
        setError('Failed to connect to Firebase');
        setConnectionStatus('error');
        setLoading(false);
      }
    };

    initializeFirebase();

    // Cleanup
    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, [loadDevices]);

  // Return data dalam format yang sama dengan useDevices original
  const totalDBD = devices.reduce((sum, device) => sum + (device.dbd || 0), 0);
  console.log('� Final DBD count for dashboard:', totalDBD);

  return {
    devices,
    systemStats: {
      totalAedes: totalDBD, // Dashboard expects totalAedes
      totalDBD, // Keep for backwards compatibility
      totalCatch: systemStats.total_captures || 0,
      todayCount: systemStats.total_captures || 0, // Simplified untuk demo
      onlineDevices: devices.filter(d => d.status === 'online').length,
      totalDevices: devices.length,
      avgTemperature: systemStats.avg_temperature || 0,
      avgHumidity: systemStats.avg_humidity || 0
    },
    loading: loading || statsLoading,
    error,
    connectionStatus,
    lastUpdate,
    refreshData,
    addDevice
  };
};

export default useDevicesFirebase;