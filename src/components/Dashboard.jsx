import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Bug, 
  Thermometer, 
  Droplets, 
  Activity, 
  RotateCcw, 
  Calendar,
  MapPin,
  Plus,
  HelpCircle,
  LogOut,
  User
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import useUserPermissions from '../hooks/useUserPermissions';
import MapView from './MapView';
import DeviceDetail from './DeviceDetail';
import DeviceList from './DeviceList';
import ConnectionStatus from './ConnectionStatus';
import AddDeviceModal from './AddDeviceModal';
import FirebaseDataViewer from './FirebaseDataViewer';
import Tooltip from './UI/Tooltip';
import HelpModal from './UI/HelpModal';
import ErrorState from './UI/ErrorState';
import useDevicesFirebase from '../hooks/useDevicesFirebase';

/**
 * Main Dashboard component for MosQ IoT system
 * Displays overview cards, map, and device management
 */
const Dashboard = () => {
  const navigate = useNavigate();
  const { user, logout, isAdmin, isPublic } = useAuth();
  
  // Use Firebase hook instead of regular useDevices
  const {
    devices,
    systemStats,
    loading,
    error,
    connectionStatus,
    lastUpdate,
    refreshData,
    addDevice
  } = useDevicesFirebase();

  // Get user permissions
  const permissions = useUserPermissions(devices);

  const [selectedDevice, setSelectedDevice] = useState(null);
  const [showDeviceDetail, setShowDeviceDetail] = useState(false);
  const [mapCenter, setMapCenter] = useState([-6.896, 107.634]);
  const [mapZoom, setMapZoom] = useState(15);
  const [showAddDevice, setShowAddDevice] = useState(false);
  const [isAddMode, setIsAddMode] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [showHelp, setShowHelp] = useState(false);

  /**
   * Handle device marker click - center map and show details
   */
  const handleDeviceClick = (device) => {
    setSelectedDevice(device);
    setShowDeviceDetail(true);
    setMapCenter([device.lat, device.lng]);
    setMapZoom(17);
  };

  /**
   * Close device detail panel
   */
  const handleCloseDetail = () => {
    setShowDeviceDetail(false);
    setSelectedDevice(null);
  };

  /**
   * Manage body overflow when modal is open
   */
  useEffect(() => {
    if (showDeviceDetail || showAddDevice) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    // Cleanup on unmount
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [showDeviceDetail, showAddDevice]);

  /**
   * Handle adding new device
   */
  const handleAddDevice = () => {
    setShowAddDevice(true);
    setSelectedLocation(null);
    setIsAddMode(false);
    // Close help modal if open to prevent z-index conflicts
    setShowHelp(false);
  };

  /**
   * Handle opening help modal
   */
  const handleShowHelp = () => {
    setShowHelp(true);
    // Close add device modal if open to prevent conflicts
    if (showAddDevice) {
      setShowAddDevice(false);
      setIsAddMode(false);
      setSelectedLocation(null);
    }
  };

  /**
   * Handle map click when in add mode
   */
  const handleMapClickForAdd = () => {
    setIsAddMode(true);
  };

  /**
   * Handle location selection on map
   */
  const handleLocationSelect = (location) => {
    setSelectedLocation(location);
    setIsAddMode(false);
  };

  /**
   * Handle device addition
   */
  const handleDeviceAdd = (deviceData) => {
    addDevice(deviceData);
    setShowAddDevice(false);
    setIsAddMode(false);
    setSelectedLocation(null);
    
    // Center map on new device
    setMapCenter([deviceData.lat, deviceData.lng]);
    setMapZoom(17);
  };

  /**
   * Handle add device modal close
   */
  const handleAddDeviceClose = () => {
    setShowAddDevice(false);
    setIsAddMode(false);
    setSelectedLocation(null);
  };

  /**
   * Handle logout
   */
  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  /**
   * Format timestamp for display
   */
  const formatLastUpdate = (timestamp) => {
    if (!timestamp) return 'Never';
    const date = new Date(timestamp);
    return date.toLocaleTimeString('id-ID', { 
      hour: '2-digit', 
      minute: '2-digit',
      second: '2-digit'
    });
  };

  // Summary cards data
  const summaryCards = [
    {
      title: 'Total DBD',
      value: systemStats.totalAedes || 0,
      icon: Bug,
      color: 'text-red-600',
      bgColor: 'bg-red-50',
      description: 'DBD mosquitos detected',
      trend: '+5.2%'
    },
    {
      title: 'Total Tangkapan',
      value: systemStats.totalCatch || 0,
      icon: Activity,
      color: 'text-bice_blue-600',
      bgColor: 'bg-bice_blue-900',
      description: 'All insects caught',
      trend: '+8.1%'
    },
    {
      title: 'Hari Ini',
      value: systemStats.todayCount || 0,
      icon: Calendar,
      color: 'text-polynesian_blue-600',
      bgColor: 'bg-polynesian_blue-900',
      description: 'Today\'s catch count',
      trend: '+12.3%'
    },
    {
      title: 'Perangkat Aktif',
      value: `${systemStats.onlineDevices || 0}/${systemStats.totalDevices || 0}`,
      icon: MapPin,
      color: 'text-pumpkin-600',
      bgColor: 'bg-pumpkin-900',
      description: 'Online devices',
      trend: connectionStatus === 'connected' ? 'All connected' : 'Some offline'
    }
  ];

  // Environmental data cards
  const environmentCards = [
    {
      title: 'Suhu Rata-rata',
      value: `${systemStats.avgTemperature || 0}°C`,
      icon: Thermometer,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50'
    },
    {
      title: 'Kelembapan',
      value: `${systemStats.avgHumidity || 0}%`,
      icon: Droplets,
      color: 'text-cyan-600',
      bgColor: 'bg-cyan-50'
    }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-anti_flash_white-600 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pumpkin-500 mx-auto mb-4"></div>
          <p className="text-polynesian_blue-400">Memuat data perangkat...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-anti_flash_white-600">
        <ErrorState 
          error={error}
          type="network"
          onRetry={refreshData}
          isRetrying={loading}
          className="min-h-screen"
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-anti_flash_white-600">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-silver-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Bug className="h-8 w-8 text-pumpkin-500" />
                <h1 className="text-2xl font-bold text-polynesian_blue-500">MosQ IoT Dashboard</h1>
              </div>
              
              {/* Connection Status */}
              <ConnectionStatus 
                status={connectionStatus} 
                lastUpdate={lastUpdate}
                onRefresh={refreshData}
              />
            </div>

            {/* Header Actions */}
            <div className="flex items-center space-x-3">
              {/* User Info */}
              <div className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg ${
                isAdmin 
                  ? 'bg-blue-50 border border-blue-200' 
                  : 'bg-green-50 border border-green-200'
              }`}>
                <User className={`h-4 w-4 ${isAdmin ? 'text-blue-600' : 'text-green-600'}`} />
                <div className="flex flex-col">
                  <span className={`text-sm font-medium ${isAdmin ? 'text-blue-900' : 'text-green-900'}`}>
                    {user?.name || user?.username || 'User'}
                  </span>
                  <span className={`text-xs ${isAdmin ? 'text-blue-600' : 'text-green-600'}`}>
                    {isAdmin ? '👔 Admin' : '👤 Masyarakat'}
                    {isPublic && user?.deviceId && ` • ${user.deviceId}`}
                  </span>
                </div>
              </div>
              
              <span className="text-sm text-bice_blue-400">
                Update: {formatLastUpdate(lastUpdate)}
              </span>
              
              {/* Help Button */}
              <Tooltip content="Bantuan & Panduan Penggunaan">
                <button
                  onClick={handleShowHelp}
                  className="p-2 text-bice_blue-400 hover:text-polynesian_blue-500 hover:bg-anti_flash_white-700 rounded-lg transition-colors"
                  title="Bantuan"
                >
                  <HelpCircle className="h-5 w-5" />
                </button>
              </Tooltip>
              
              {/* Logout Button */}
              <Tooltip content="Keluar dari dashboard">
                <button
                  onClick={handleLogout}
                  className="p-2 text-red-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  title="Logout"
                >
                  <LogOut className="h-5 w-5" />
                </button>
              </Tooltip>
              
              {/* Add Device Button */}
              {permissions.canAddDevice ? (
                <Tooltip content={isPublic ? "Daftarkan alat MosQ Anda ke sistem" : "Tambah perangkat MosQ Trap baru ke sistem"}>
                  <button
                    onClick={handleAddDevice}
                    className="flex items-center space-x-2 px-3 py-2 bg-pumpkin-500 text-white rounded-lg hover:bg-pumpkin-600 transition-colors"
                    title="Tambah MosQ Trap baru"
                  >
                    <Plus className="h-4 w-4" />
                    <span className="hidden sm:inline">
                      {isPublic ? 'Daftarkan Alat' : 'Tambah MosQ Trap'}
                    </span>
                  </button>
                </Tooltip>
              ) : isPublic ? (
                <Tooltip content={permissions.getAddDeviceBlockMessage()}>
                  <button
                    disabled
                    className="flex items-center space-x-2 px-3 py-2 bg-gray-300 text-gray-500 rounded-lg cursor-not-allowed opacity-60"
                    title="Sudah mendaftarkan alat"
                  >
                    <Plus className="h-4 w-4" />
                    <span className="hidden sm:inline">Alat Terdaftar</span>
                  </button>
                </Tooltip>
              ) : null}
              
              <Tooltip content="Refresh data dari semua perangkat">
                <button
                  onClick={refreshData}
                  className="p-2 text-bice_blue-400 hover:text-polynesian_blue-500 hover:bg-anti_flash_white-700 rounded-lg transition-colors"
                  title="Refresh data"
                >
                  <RotateCcw className="h-5 w-5" />
                </button>
              </Tooltip>
            </div>
          </div>
        </div>
      </header>

      {/* Error Alert */}
      {error && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          <div className="bg-red-50 border border-red-200 rounded-md p-4">
            <div className="flex">
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">Error</h3>
                <p className="text-sm text-red-700 mt-1">{error}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {summaryCards.map((card, index) => (
            <Tooltip 
              key={index}
              content={`${card.description}. Trend: ${card.trend}`}
              position="bottom"
            >
              <div className="bg-anti_flash_white-500 rounded-xl shadow-sm p-6 hover:shadow-lg transition-all duration-200 border border-silver-600 cursor-help group">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-4">
                    <div className={`${card.bgColor} ${card.color} p-3 rounded-xl shadow-sm group-hover:scale-105 transition-transform duration-200`}>
                      <card.icon className="h-6 w-6" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-bice_blue-500 mb-1">{card.title}</p>
                      <p className="text-2xl font-bold text-polynesian_blue-500 leading-tight">{card.value}</p>
                    </div>
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-silver-500">
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-bice_blue-400 flex-1">{card.description}</p>
                    <p className="text-xs text-pumpkin-600 font-semibold ml-2">{card.trend}</p>
                  </div>
                </div>
              </div>
            </Tooltip>
          ))}
        </div>

        {/* Environment Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {environmentCards.map((card, index) => (
            <div key={index} className="bg-anti_flash_white-500 rounded-xl shadow-sm p-6 hover:shadow-lg transition-all duration-200 border border-anti_flash_white-400 group">
              <div className="flex items-center space-x-4">
                <div className={`${card.bgColor} ${card.color} p-3 rounded-xl shadow-sm group-hover:scale-105 transition-transform duration-200`}>
                  <card.icon className="h-6 w-6" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-bice_blue-400 mb-1">{card.title}</p>
                  <p className="text-2xl font-bold text-polynesian_blue-500 leading-tight">{card.value}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
          {/* Map Section */}
          <div className="xl:col-span-3">
            <div className="bg-silver-700 rounded-lg shadow-sm p-6 h-[600px] flex flex-col border border-silver-500">
              <div className="flex justify-between items-center mb-4">
                <Tooltip content="Peta interaktif menampilkan lokasi semua perangkat MosQ Trap. Klik marker untuk detail.">
                  <h2 className="text-lg font-semibold text-polynesian_blue-500 cursor-help">Peta Perangkat</h2>
                </Tooltip>
                <div className="flex items-center space-x-2 text-sm text-bice_blue-400">
                  <Tooltip content="Perangkat yang aktif dan mengirim data">
                    <div className="flex items-center space-x-1 cursor-help">
                      <div className="w-3 h-3 bg-pumpkin-500 rounded-full"></div>
                      <span>Online</span>
                    </div>
                  </Tooltip>
                  <Tooltip content="Perangkat yang tidak terhubung atau bermasalah">
                    <div className="flex items-center space-x-1 cursor-help">
                      <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                      <span>Offline</span>
                    </div>
                  </Tooltip>
                </div>
              </div>
              
              <div className="flex-1 rounded-lg overflow-hidden">
                <MapView
                  devices={devices}
                  onDeviceClick={handleDeviceClick}
                  center={mapCenter}
                  zoom={mapZoom}
                  isAddMode={isAddMode}
                  onMapClick={handleLocationSelect}
                />
              </div>
            </div>
          </div>

          {/* Device List */}
          <div className="xl:col-span-1">
            <DeviceList
              devices={devices}
              onDeviceSelect={handleDeviceClick}
              selectedDevice={selectedDevice}
            />
          </div>
        </div>

        {/* Firebase Data Section */}
        <div className="mt-8">
          <FirebaseDataViewer />
        </div>
      </div>

      {/* Device Detail Panel */}
      {showDeviceDetail && selectedDevice && (
        <DeviceDetail
          device={selectedDevice}
          isOpen={showDeviceDetail}
          onClose={handleCloseDetail}
        />
      )}

      {/* Add Device Modal */}
      <AddDeviceModal
        isOpen={showAddDevice}
        onClose={handleAddDeviceClose}
        onAddDevice={handleDeviceAdd}
        onMapClick={handleMapClickForAdd}
        selectedLocation={selectedLocation}
      />

      {/* Help Modal */}
      <HelpModal
        isOpen={showHelp}
        onClose={() => setShowHelp(false)}
      />
    </div>
  );
};

export default Dashboard;