import React, { useState, useEffect, useCallback } from 'react';
import { 
  X, 
  MapPin, 
  Save, 
  AlertCircle,
  Map,
  Plus,
  Bug,
  Minimize2,
  Maximize2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import useUserPermissions from '../hooks/useUserPermissions';
import Tooltip from './UI/Tooltip';

/**
 * AddDeviceModal component - Modal for adding new IoT devices
 * Allows user to click on map to set location and configure device settings
 */
const AddDeviceModal = ({ isOpen, onClose, onAddDevice, onMapClick, selectedLocation }) => {
  const { user, isPublic, isAdmin } = useAuth();
  const permissions = useUserPermissions([]);
  
  /**
   * Generate unique device ID
   */
  const generateDeviceId = useCallback(() => {
    const timestamp = Date.now().toString().slice(-4);
    const random = Math.random().toString(36).substring(2, 4).toUpperCase();
    return `MOSQ-${timestamp}${random}`;
  }, []);
  
  const [formData, setFormData] = useState({
    id: '',
    location: '',
    description: '',
    type: 'MosQ-Trap'
  });
  const [errors, setErrors] = useState({});
  const [waitingForLocation, setWaitingForLocation] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);

  /**
   * Reset form when modal opens/closes
   */
  useEffect(() => {
    if (isOpen) {
      const deviceId = isPublic && user?.deviceId ? user.deviceId : generateDeviceId();
      
      setFormData({
        id: deviceId,
        location: '',
        description: '',
        type: 'MosQ-Trap'
      });
      setErrors({});
      setWaitingForLocation(false);
      setIsMinimized(false);
    }
  }, [isOpen, isPublic, user, generateDeviceId]);

  /**
   * Update location when map is clicked
   */
  useEffect(() => {
    if (selectedLocation && waitingForLocation) {
      setFormData(prev => ({
        ...prev,
        location: `${selectedLocation.lat.toFixed(6)}, ${selectedLocation.lng.toFixed(6)}`
      }));
      setWaitingForLocation(false);
      setIsMinimized(false); // Restore modal setelah lokasi dipilih
      
      // Clear location error if exists
      if (errors.location) {
        setErrors(prev => ({
          ...prev,
          location: null
        }));
      }
    }
  }, [selectedLocation, waitingForLocation, errors.location]);

  /**
   * Handle input changes
   */
  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: null
      }));
    }
  };

  /**
   * Validate form data
   */
  const validateForm = () => {
    const newErrors = {};

    if (!formData.id.trim()) {
      newErrors.id = 'Device ID is required';
    } else if (!/^MOSQ-\w+$/.test(formData.id)) {
      newErrors.id = 'Device ID must follow format: MOSQ-XXXX';
    }

    if (!formData.location.trim()) {
      newErrors.location = 'Location is required';
    }

    if (!selectedLocation) {
      newErrors.location = 'Please select location on map';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /**
   * Handle form submission
   */
  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    const newDevice = {
      id: formData.id,
      lat: selectedLocation.lat,
      lng: selectedLocation.lng,
      location: formData.description,
      description: formData.description,
      type: formData.type,
      status: 'offline', // New devices start offline
      aedes: 0,
      total: 0,
      lastUpdate: new Date().toISOString(),
      temperature: 25.0 + (Math.random() * 5), // Random initial temp 25-30°C
      humidity: 60 + Math.floor(Math.random() * 20), // Random humidity 60-80%
      isNew: true // Flag to identify new devices
    };

    onAddDevice(newDevice);
    onClose();
  };

  /**
   * Handle map location selection
   */
  const handleSelectLocation = () => {
    setWaitingForLocation(true);
    setIsMinimized(true); // Minimize modal saat pilih lokasi
    if (onMapClick) {
      onMapClick(); // Notify parent to enter map selection mode
    }
  };

  /**
   * Toggle minimize/maximize modal
   */
  const toggleMinimize = () => {
    setIsMinimized(!isMinimized);
  };

  /**
   * Handle ESC key to close modal
   */
  useEffect(() => {
    const handleEscKey = (event) => {
      if (event.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscKey);
    }

    return () => {
      document.removeEventListener('keydown', handleEscKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop - hanya tampil jika tidak minimized */}
      {!isMinimized && (
        <div 
          className="modal-backdrop fixed inset-0 bg-black bg-opacity-50 transition-opacity"
          onClick={onClose}
        />
      )}

      {/* Floating Modal Panel */}
      <div 
        className={`
          fixed top-4 right-4 bg-white shadow-xl rounded-lg border
          transform transition-all duration-300 ease-in-out
          ${isMinimized ? 'w-80 h-16' : 'w-96 max-h-[calc(100vh-2rem)]'}
        `}
        style={{ zIndex: 9999 }}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <div className="flex items-center space-x-2">
            <Plus className="h-5 w-5 text-pumpkin-600" />
            <h2 className={`font-semibold text-gray-900 ${isMinimized ? 'text-sm' : 'text-lg'}`}>
              {isMinimized ? 'Tambah MosQ Trap' : 'Tambah MosQ Trap Baru'}
            </h2>
          </div>
          <div className="flex items-center space-x-2">
            {/* Minimize/Maximize Button */}
            <Tooltip content={isMinimized ? 'Perbesar modal' : 'Perkecil modal untuk akses peta'}>
              <button
                onClick={toggleMinimize}
                className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded transition-colors"
                title={isMinimized ? 'Maximize' : 'Minimize'}
              >
                {isMinimized ? <Maximize2 className="h-4 w-4" /> : <Minimize2 className="h-4 w-4" />}
              </button>
            </Tooltip>
            {/* Close Button */}
            <Tooltip content="Tutup modal tanpa menyimpan">
              <button
                onClick={onClose}
                className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </Tooltip>
          </div>
        </div>

        {/* Content - hidden when minimized */}
        {!isMinimized && (
          <>
            {/* Form Content */}
            <div className="p-4 space-y-4 max-h-[calc(100vh-8rem)] overflow-y-auto custom-scrollbar">
              {/* Device ID */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Device ID
                  {isPublic && (
                    <span className="ml-2 text-xs text-green-600 font-normal">
                      (Sesuai ID alat Anda)
                    </span>
                  )}
                </label>
                <input
                  type="text"
                  value={formData.id}
                  onChange={(e) => handleInputChange('id', e.target.value)}
                  disabled={isPublic} // Disable untuk public user
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-pumpkin-500 focus:border-pumpkin-500 ${
                    errors.id ? 'border-red-500' : 'border-gray-300'
                  } ${isPublic ? 'bg-gray-100 cursor-not-allowed' : ''}`}
                  placeholder="MOSQ-XXXX"
                />
                {isPublic && (
                  <p className="text-xs text-gray-600 mt-1">
                    Device ID otomatis sesuai dengan alat yang Anda beli
                  </p>
                )}
                {errors.id && (
                  <p className="text-sm text-red-600 mt-1 flex items-center space-x-1">
                    <AlertCircle className="h-4 w-4" />
                    <span>{errors.id}</span>
                  </p>
                )}
              </div>

              {/* Device Info */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                <div className="flex items-center space-x-2 mb-2">
                  <Bug className="h-4 w-4 text-blue-600" />
                  <h4 className="text-sm font-medium text-blue-900">MosQ Trap IoT Device</h4>
                </div>
                <p className="text-xs text-blue-800">
                  Perangkap nyamuk IoT untuk menangkap dan mengklasifikasikan nyamuk DBD 
                  (Dengue), monitoring lingkungan, dan pelaporan real-time 
                  untuk analisis vektor DBD.
                </p>
              </div>

              {/* Location */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Lokasi
                </label>
                <div className="flex space-x-2">
                  <Tooltip content="Lokasi akan diisi otomatis saat Anda klik di peta">
                    <input
                      type="text"
                      value={formData.location}
                      onChange={(e) => handleInputChange('location', e.target.value)}
                      className={`flex-1 px-3 py-2 border rounded-lg focus:ring-2 focus:ring-pumpkin-500 focus:border-pumpkin-500 ${
                        errors.location ? 'border-red-500' : 'border-gray-300'
                      }`}
                      placeholder="Klik 'Pilih di Map' untuk set koordinat"
                      readOnly
                    />
                  </Tooltip>
                  <Tooltip content="Klik tombol ini, lalu klik di peta untuk memilih lokasi perangkat">
                    <button
                      type="button"
                      onClick={handleSelectLocation}
                      disabled={waitingForLocation}
                      className={`px-3 py-2 border border-pumpkin-600 text-pumpkin-600 rounded-lg hover:bg-pumpkin-50 transition-colors flex items-center space-x-1 ${
                        waitingForLocation ? 'bg-pumpkin-100 cursor-wait' : ''
                      }`}
                    >
                      <Map className="h-4 w-4" />
                      <span className="text-sm">{waitingForLocation ? 'Pilih...' : 'Map'}</span>
                    </button>
                  </Tooltip>
                </div>
                {errors.location && (
                  <p className="text-sm text-red-600 mt-1 flex items-center space-x-1">
                    <AlertCircle className="h-4 w-4" />
                    <span>{errors.location}</span>
                  </p>
                )}
                {waitingForLocation && (
                  <p className="text-sm text-blue-600 mt-1 flex items-center space-x-1">
                    <MapPin className="h-4 w-4 animate-pulse" />
                    <span>Modal diminimize - klik pada map untuk memilih lokasi</span>
                  </p>
                )}
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Deskripsi Lokasi
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  rows={3}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-pumpkin-500 focus:border-pumpkin-500 ${
                    errors.description ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Contoh: Gedung A - Lantai 2 - Area Kantin"
                />
                {errors.description && (
                  <p className="text-sm text-red-600 mt-1 flex items-center space-x-1">
                    <AlertCircle className="h-4 w-4" />
                    <span>{errors.description}</span>
                  </p>
                )}
              </div>

              {/* Location Preview */}
              {selectedLocation && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                  <div className="flex items-center space-x-2 text-sm text-green-700">
                    <MapPin className="h-4 w-4" />
                    <span className="font-medium">Lokasi Terpilih:</span>
                  </div>
                  <div className="text-sm font-mono text-green-800 mt-1">
                    Lat: {selectedLocation.lat.toFixed(6)}, Lng: {selectedLocation.lng.toFixed(6)}
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex justify-end space-x-3 p-4 border-t border-gray-200 bg-gray-50">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Batal
              </button>
              <button
                onClick={handleSubmit}
                disabled={!selectedLocation}
                className="px-4 py-2 bg-pumpkin-600 text-white rounded-lg hover:bg-pumpkin-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
              >
                <Save className="h-4 w-4" />
                <span>Tambah MosQ Trap</span>
              </button>
            </div>
          </>
        )}

        {/* Minimized State Info */}
        {isMinimized && waitingForLocation && (
          <div className="px-4 py-2">
            <p className="text-sm text-blue-600 flex items-center space-x-2">
              <MapPin className="h-4 w-4 animate-pulse" />
              <span>Klik pada map untuk memilih lokasi...</span>
            </p>
          </div>
        )}
      </div>
    </>
  );
};

export default AddDeviceModal;