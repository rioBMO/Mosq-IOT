import axios from 'axios';

// Base API configuration
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Mock data for development
const MOCK_DEVICES = [
  {
    id: "MOSQ-001",
    lat: -6.895,
    lng: 107.633,
    location: "Gedung A - Lantai 1 - Area Lobby",
    status: "online",
    aedes: 8,
    total: 15,
    lastUpdate: "2025-10-04T14:28:00Z",
    temperature: 28.5,
    humidity: 75,
    type: "MosQ-Trap"
  },
  {
    id: "MOSQ-002",
    lat: -6.896,
    lng: 107.634,
    location: "Gedung B - Lantai 2 - Area Kantin",
    status: "online",
    aedes: 5,
    total: 12,
    lastUpdate: "2025-10-04T14:26:00Z",
    temperature: 27.9,
    humidity: 72,
    type: "MosQ-Trap"
  },
  {
    id: "MOSQ-003",
    lat: -6.897,
    lng: 107.635,
    location: "Gedung C - Lantai 3 - Area Toilet",
    status: "offline",
    aedes: 12,
    total: 20,
    lastUpdate: "2025-10-04T13:15:00Z",
    temperature: 29.1,
    humidity: 68,
    type: "MosQ-Trap"
  },
  {
    id: "MOSQ-004",
    lat: -6.898,
    lng: 107.636,
    location: "Gedung D - Lantai 1 - Area Parkir",
    status: "online",
    aedes: 3,
    total: 8,
    lastUpdate: "2025-10-04T14:30:00Z",
    temperature: 26.8,
    humidity: 80,
    type: "MosQ-Trap"
  }
];

const MOCK_HISTORY = {
  "MOSQ-001": {
    history: [
      { time: "2025-10-04T00:00:00Z", aedes: 2, other: 3, total: 5 },
      { time: "2025-10-04T04:00:00Z", aedes: 1, other: 2, total: 3 },
      { time: "2025-10-04T08:00:00Z", aedes: 3, other: 4, total: 7 },
      { time: "2025-10-04T12:00:00Z", aedes: 4, other: 3, total: 7 },
      { time: "2025-10-04T16:00:00Z", aedes: 5, other: 2, total: 7 },
      { time: "2025-10-04T20:00:00Z", aedes: 3, other: 1, total: 4 }
    ]
  },
  "MOSQ-002": {
    history: [
      { time: "2025-10-04T00:00:00Z", aedes: 1, other: 4, total: 5 },
      { time: "2025-10-04T04:00:00Z", aedes: 2, other: 3, total: 5 },
      { time: "2025-10-04T08:00:00Z", aedes: 1, other: 2, total: 3 },
      { time: "2025-10-04T12:00:00Z", aedes: 3, other: 2, total: 5 },
      { time: "2025-10-04T16:00:00Z", aedes: 2, other: 1, total: 3 },
      { time: "2025-10-04T20:00:00Z", aedes: 1, other: 2, total: 3 }
    ]
  }
};

// Simulate network delay for realistic experience
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Fetch all devices from API (with fallback to mock data)
 * @returns {Promise<Array>} Array of device objects
 */
export const fetchDevices = async () => {
  try {
    // Try real API first
    const response = await api.get('/devices');
    return response.data;
  } catch (error) {
    console.warn('API not available, using mock data:', error.message);
    // Simulate network delay
    await delay(500);
    // Add some random variation to mock data for demo
    return MOCK_DEVICES.map(device => ({
      ...device,
      aedes: device.aedes + Math.floor(Math.random() * 3) - 1, // ±1 variation
      total: device.total + Math.floor(Math.random() * 5) - 2, // ±2 variation
      temperature: +(device.temperature + (Math.random() * 2 - 1)).toFixed(1),
      humidity: Math.max(40, Math.min(95, device.humidity + Math.floor(Math.random() * 10) - 5)),
      lastUpdate: new Date().toISOString()
    }));
  }
};

/**
 * Fetch device history data
 * @param {string} deviceId - Device ID to fetch history for
 * @returns {Promise<Object>} History data object
 */
export const fetchDeviceHistory = async (deviceId) => {
  try {
    const response = await api.get(`/devices/${deviceId}/history`);
    return response.data;
  } catch (error) {
    console.warn('History API not available, using mock data:', error.message);
    await delay(300);
    return MOCK_HISTORY[deviceId] || { history: [] };
  }
};

/**
 * Update device configuration
 * @param {string} deviceId - Device ID
 * @param {Object} config - Configuration object
 * @returns {Promise<Object>} Updated device data
 */
export const updateDeviceConfig = async (deviceId, config) => {
  try {
    const response = await api.put(`/devices/${deviceId}/config`, config);
    return response.data;
  } catch (error) {
    console.warn('Config API not available:', error.message);
    await delay(200);
    return { success: true, message: 'Configuration updated (mock)' };
  }
};

/**
 * Get system statistics
 * @returns {Promise<Object>} System stats
 */
export const fetchSystemStats = async () => {
  try {
    const response = await api.get('/stats');
    return response.data;
  } catch (error) {
    console.warn('Stats API not available, using calculated mock data:', error.message);
    await delay(300);
    
    // Calculate stats from mock devices
    const devices = MOCK_DEVICES;
    const totalAedes = devices.reduce((sum, device) => sum + device.aedes, 0);
    const totalCatch = devices.reduce((sum, device) => sum + device.total, 0);
    const onlineDevices = devices.filter(device => device.status === 'online').length;
    
    return {
      totalAedes,
      totalCatch,
      todayCount: Math.floor(totalCatch * 0.3), // Simulate today's catch
      onlineDevices,
      totalDevices: devices.length,
      avgTemperature: +(devices.reduce((sum, device) => sum + device.temperature, 0) / devices.length).toFixed(1),
      avgHumidity: Math.floor(devices.reduce((sum, device) => sum + device.humidity, 0) / devices.length)
    };
  }
};

/**
 * Add new device to the system
 * @param {Object} deviceData - New device configuration
 * @returns {Promise<Object>} Created device data
 */
export const addDevice = async (deviceData) => {
  try {
    const response = await api.post('/devices', deviceData);
    return response.data;
  } catch (error) {
    console.warn('Add device API not available, using mock response:', error.message);
    await delay(500);
    
    // Return the device data as if it was successfully created
    return {
      ...deviceData,
      id: deviceData.id || generateDeviceId(),
      createdAt: new Date().toISOString(),
      success: true
    };
  }
};

/**
 * Delete device from the system
 * @param {string} deviceId - Device ID to delete
 * @returns {Promise<Object>} Deletion confirmation
 */
export const deleteDevice = async (deviceId) => {
  try {
    const response = await api.delete(`/devices/${deviceId}`);
    return response.data;
  } catch (error) {
    console.warn('Delete device API not available, using mock response:', error.message);
    await delay(300);
    return { success: true, message: `Device ${deviceId} deleted (mock)` };
  }
};

const generateDeviceId = () => {
  const timestamp = Date.now().toString().slice(-4);
  const random = Math.random().toString(36).substring(2, 4).toUpperCase();
  return `MOSQ-${timestamp}${random}`;
};

export default api;