import { useState, useEffect, useCallback, useRef } from 'react';
import { fetchDevices, fetchSystemStats } from '../api';
import { io } from 'socket.io-client';

/**
 * Custom hook for managing device data with real-time updates
 * Handles WebSocket connections, polling fallback, and state management
 */
const useDevices = () => {
  const [devices, setDevices] = useState([]);
  const [systemStats, setSystemStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [connectionStatus, setConnectionStatus] = useState('disconnected');
  const [lastUpdate, setLastUpdate] = useState(null);
  
  const socketRef = useRef(null);
  const pollingIntervalRef = useRef(null);

  /**
   * Load initial device data with enhanced error handling
   */
  const loadDevices = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const [devicesData, statsData] = await Promise.all([
        fetchDevices(),
        fetchSystemStats()
      ]);
      
      setDevices(devicesData);
      setSystemStats(statsData);
      setLastUpdate(new Date());
    } catch (err) {
      console.error('Error loading devices:', err);
      
      // More specific error handling
      if (err.name === 'TypeError' && err.message.includes('fetch')) {
        setError({
          type: 'network',
          message: 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
          code: 'NETWORK_ERROR'
        });
      } else if (err.status === 500) {
        setError({
          type: 'server',
          message: 'Server mengalami kesalahan. Tim kami sedang menangani masalah ini.',
          code: 'SERVER_ERROR'
        });
      } else if (err.status === 404) {
        setError({
          type: 'not_found',
          message: 'Endpoint API tidak ditemukan. Silakan hubungi administrator.',
          code: 'NOT_FOUND'
        });
      } else {
        setError({
          type: 'unknown',
          message: err.message || 'Terjadi kesalahan yang tidak diketahui.',
          code: 'UNKNOWN_ERROR'
        });
      }
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Initialize WebSocket connection for real-time updates
   */
  const initializeSocket = useCallback(() => {
    try {
      const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'ws://localhost:3001';
      
      socketRef.current = io(SOCKET_URL, {
        transports: ['websocket'],
        timeout: 5000,
      });

      socketRef.current.on('connect', () => {
        console.log('Socket connected');
        setConnectionStatus('connected');
        setError(null);
        
        // Stop polling when socket connects
        if (pollingIntervalRef.current) {
          clearInterval(pollingIntervalRef.current);
          pollingIntervalRef.current = null;
        }
      });

      socketRef.current.on('disconnect', () => {
        console.log('Socket disconnected');
        setConnectionStatus('disconnected');
        // Start polling fallback
        startPolling();
      });

      socketRef.current.on('connect_error', (error) => {
        console.warn('Socket connection failed, falling back to polling:', error.message);
        setConnectionStatus('error');
        // Start polling fallback
        startPolling();
      });

      // Listen for device updates
      socketRef.current.on('deviceUpdate', (updatedDevice) => {
        setDevices(prevDevices => 
          prevDevices.map(device => 
            device.id === updatedDevice.id ? { ...device, ...updatedDevice } : device
          )
        );
        setLastUpdate(new Date());
      });

      // Listen for system stats updates
      socketRef.current.on('statsUpdate', (newStats) => {
        setSystemStats(newStats);
      });

      // Listen for new device additions
      socketRef.current.on('deviceAdded', (newDevice) => {
        setDevices(prevDevices => [...prevDevices, newDevice]);
      });

      // Listen for device removals
      socketRef.current.on('deviceRemoved', (deviceId) => {
        setDevices(prevDevices => prevDevices.filter(device => device.id !== deviceId));
      });

    } catch (error) {
      console.warn('Failed to initialize socket, using polling:', error.message);
      setConnectionStatus('error');
      startPolling();
    }
  }, []);

  /**
   * Start polling fallback when WebSocket is not available
   */
  const startPolling = useCallback(() => {
    if (pollingIntervalRef.current) return; // Already polling
    
    console.log('Starting polling fallback (30s interval)');
    setConnectionStatus('polling');
    
    pollingIntervalRef.current = setInterval(async () => {
      try {
        const [devicesData, statsData] = await Promise.all([
          fetchDevices(),
          fetchSystemStats()
        ]);
        
        setDevices(devicesData);
        setSystemStats(statsData);
        setLastUpdate(new Date());
        setError(null);
      } catch (err) {
        console.error('Polling error:', err);
        setError('Failed to update device data');
      }
    }, 30000); // Poll every 30 seconds
  }, []);

  /**
   * Manually refresh device data
   */
  const refreshData = useCallback(async () => {
    await loadDevices();
  }, [loadDevices]);

  /**
   * Get device by ID
   */
  const getDeviceById = useCallback((deviceId) => {
    return devices.find(device => device.id === deviceId);
  }, [devices]);

  /**
   * Add new device to the system
   */
  const addDevice = useCallback((newDevice) => {
    setDevices(prevDevices => [...prevDevices, newDevice]);
    
    // Remove "isNew" flag after 10 seconds
    setTimeout(() => {
      setDevices(prevDevices => 
        prevDevices.map(device => 
          device.id === newDevice.id 
            ? { ...device, isNew: false }
            : device
        )
      );
    }, 10000);
    
    // Emit to socket if connected
    if (socketRef.current && connectionStatus === 'connected') {
      socketRef.current.emit('addDevice', newDevice);
    }
    
    setLastUpdate(new Date());
  }, [connectionStatus]);

  /**
   * Remove device from system
   */
  const removeDevice = useCallback((deviceId) => {
    setDevices(prevDevices => prevDevices.filter(device => device.id !== deviceId));
    
    // Emit to socket if connected
    if (socketRef.current && connectionStatus === 'connected') {
      socketRef.current.emit('removeDevice', deviceId);
    }
    
    setLastUpdate(new Date());
  }, [connectionStatus]);

  // Initialize on mount
  useEffect(() => {
    loadDevices();
    
    // Try WebSocket first, fallback to polling
    const initTimer = setTimeout(() => {
      initializeSocket();
    }, 1000); // Give initial load time to complete

    return () => {
      clearTimeout(initTimer);
    };
  }, [loadDevices, initializeSocket]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }
    };
  }, []);

  /**
   * Get devices by status
   */
  const getDevicesByStatus = useCallback((status) => {
    return devices.filter(device => device.status === status);
  }, [devices]);

  return {
    devices,
    systemStats,
    loading,
    error,
    connectionStatus,
    lastUpdate,
    refreshData,
    getDeviceById,
    getDevicesByStatus,
    addDevice,
    removeDevice,
  };
};

export default useDevices;