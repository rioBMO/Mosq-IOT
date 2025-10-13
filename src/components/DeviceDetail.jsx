import React, { useState, useEffect } from 'react';
import { 
  X, 
  MapPin, 
  Thermometer, 
  Droplets, 
  Bug, 
  Activity, 
  Clock, 
  TrendingUp,
  BarChart3,
  PieChart,
  RefreshCw
} from 'lucide-react';
import { fetchDeviceHistory } from '../api';
import TrendChart from './Charts/TrendChart';
import SpeciesDistributionChart from './Charts/SpeciesDistributionChart';

/**
 * DeviceDetail component - Side panel showing detailed device information
 * Includes charts for historical data and environmental metrics
 */
const DeviceDetail = ({ device, isOpen, onClose }) => {
  const [historyData, setHistoryData] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [historyError, setHistoryError] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');

  /**
   * Load device history data when device changes
   */
  useEffect(() => {
    if (device && isOpen) {
      loadHistory();
    }
  }, [device, isOpen]);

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
      // Prevent background scrolling
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscKey);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  /**
   * Fetch device history from API
   */
  const loadHistory = async () => {
    if (!device) return;
    
    try {
      setLoadingHistory(true);
      setHistoryError(null);
      const response = await fetchDeviceHistory(device.id);
      setHistoryData(response.history || []);
    } catch (error) {
      console.error('Error loading history:', error);
      setHistoryError('Failed to load history data');
    } finally {
      setLoadingHistory(false);
    }
  };

  /**
   * Format timestamp for charts
   */
  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('id-ID', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  /**
   * Format full date for display
   */
  const formatFullDate = (timestamp) => {
    if (!timestamp) return 'No data';
    const date = new Date(timestamp);
    return date.toLocaleString('id-ID', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  /**
   * Format short date for mobile
   */
  const formatShortDate = (timestamp) => {
    if (!timestamp) return 'No data';
    const date = new Date(timestamp);
    return date.toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  /**
   * Calculate aedes percentage
   */
  const calculateAedesPercentage = (aedes, total) => {
    if (!total || total === 0) return 0;
    return Math.round((aedes / total) * 100);
  };

  /**
   * Get status color classes
   */
  const getStatusColor = (status) => {
    return status === 'online' 
      ? 'bg-green-100 text-green-800' 
      : 'bg-red-100 text-red-800';
  };

  if (!device) return null;

  // Prepare data for line chart
  const chartData = historyData.map(item => ({
    time: formatTime(item.time),
    aedes: item.aedes,
    other: item.other,
    total: item.total
  }));

  const tabs = [
    { id: 'overview', label: 'Overview', icon: Activity },
    { id: 'charts', label: 'Grafik', icon: BarChart3 },
    { id: 'environment', label: 'Environment', icon: Thermometer }
  ];

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div 
          className="modal-backdrop fixed inset-0 bg-black bg-opacity-50 transition-opacity z-40"
          onClick={onClose}
        />
      )}

      {/* Side Panel */}
      <div 
        className={`
          modal-panel fixed top-0 right-0 h-full w-full sm:w-[90%] md:w-[500px] lg:max-w-md bg-white shadow-xl
          transform transition-transform duration-300 ease-in-out z-50
          ${isOpen ? 'translate-x-0' : 'translate-x-full'}
        `}
      >
        <div className="flex flex-col h-full overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between p-3 sm:p-6 border-b border-gray-200 flex-shrink-0">
            <div className="flex-1 min-w-0 mr-2">
              <h2 className="text-base sm:text-xl font-semibold text-gray-900 truncate">{device.id}</h2>
              <p className="text-xs sm:text-sm text-gray-600 truncate">{device.location}</p>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors flex-shrink-0"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Status Banner */}
          <div className="px-3 sm:px-6 py-3 sm:py-4 bg-gray-50 flex-shrink-0">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center space-x-2 sm:space-x-3">
                <span className={`px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-medium ${getStatusColor(device.status)}`}>
                  {device.status === 'online' ? 'Online' : 'Offline'}
                </span>
                <div className="flex items-center space-x-1 text-xs sm:text-sm text-gray-600">
                  <Clock className="h-3 w-3 sm:h-4 sm:w-4" />
                  <span className="hidden sm:inline">{formatFullDate(device.lastUpdate)}</span>
                  <span className="sm:hidden">{formatShortDate(device.lastUpdate)}</span>
                </div>
              </div>
              <button
                onClick={loadHistory}
                disabled={loadingHistory}
                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-white rounded-lg transition-colors"
                title="Refresh data"
              >
                <RefreshCw className={`h-4 w-4 ${loadingHistory ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex border-b border-gray-200 flex-shrink-0">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 flex items-center justify-center space-x-1 sm:space-x-2 py-2 sm:py-3 px-2 sm:px-4 text-xs sm:text-sm font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'text-primary-600 border-b-2 border-primary-600 bg-primary-50'
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                }`}
              >
                <tab.icon className="h-3 w-3 sm:h-4 sm:w-4" />
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto custom-scrollbar">
            {activeTab === 'overview' && (
              <div className="p-3 sm:p-6 space-y-4 sm:space-y-6">
                {/* Key Metrics */}
                <div className="grid grid-cols-2 gap-3 sm:gap-4">
                  <div className="bg-red-50 rounded-lg p-3 sm:p-4">
                    <div className="flex items-center space-x-1 sm:space-x-2">
                      <Bug className="h-4 w-4 sm:h-5 sm:w-5 text-red-600" />
                      <span className="text-xs sm:text-sm font-medium text-red-800">DBD</span>
                    </div>
                    <p className="text-xl sm:text-2xl font-bold text-red-900 mt-1">{device.aedes}</p>
                    <p className="text-[10px] sm:text-xs text-red-600">
                      {calculateAedesPercentage(device.aedes, device.total)}% dari total
                    </p>
                  </div>

                  <div className="bg-blue-50 rounded-lg p-3 sm:p-4">
                    <div className="flex items-center space-x-1 sm:space-x-2">
                      <Activity className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600" />
                      <span className="text-xs sm:text-sm font-medium text-blue-800">Total</span>
                    </div>
                    <p className="text-xl sm:text-2xl font-bold text-blue-900 mt-1">{device.total}</p>
                    <p className="text-[10px] sm:text-xs text-blue-600">Total tangkapan</p>
                  </div>
                </div>

                {/* Device Info */}
                <div className="space-y-3">
                  <h3 className="text-lg font-medium text-gray-900">Informasi Perangkat</h3>
                  
                  <div className="space-y-3">
                    <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                      <MapPin className="h-5 w-5 text-gray-600" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">Lokasi</p>
                        <p className="text-sm text-gray-600">{device.location}</p>
                        <p className="text-xs text-gray-500">
                          {device.lat.toFixed(6)}, {device.lng.toFixed(6)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                      <Thermometer className="h-5 w-5 text-orange-600" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">Suhu</p>
                        <p className="text-sm text-gray-600">{device.temperature}°C</p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                      <Droplets className="h-5 w-5 text-cyan-600" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">Kelembapan</p>
                        <p className="text-sm text-gray-600">{device.humidity}%</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'charts' && (
              <div className="p-6 space-y-6">
                {historyError && (
                  <div className="bg-red-50 border border-red-200 rounded-md p-3">
                    <p className="text-sm text-red-800">{historyError}</p>
                  </div>
                )}

                {loadingHistory ? (
                  <div className="flex justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
                  </div>
                ) : (
                  <>
                    {/* Line Chart - Trend 24 Jam */}
                    <div>
                      <div className="flex items-center space-x-2 mb-3">
                        <TrendingUp className="h-5 w-5 text-primary-600" />
                        <h3 className="text-lg font-medium text-gray-900">Trend 24 Jam</h3>
                      </div>
                      
                      <TrendChart data={chartData} height={200} />
                    </div>

                    {/* Pie Chart - Distribusi Spesies */}
                    <div>
                      <div className="flex items-center space-x-2 mb-3">
                        <PieChart className="h-5 w-5 text-primary-600" />
                        <h3 className="text-lg font-medium text-gray-900">Distribusi Spesies</h3>
                      </div>
                      
                      <SpeciesDistributionChart 
                        aedes={device.aedes} 
                        total={device.total} 
                        height={200}
                      />
                    </div>
                  </>
                )}
              </div>
            )}

            {activeTab === 'environment' && (
              <div className="p-6 space-y-6">
                <h3 className="text-lg font-medium text-gray-900">Data Lingkungan</h3>
                
                {/* Temperature Card */}
                <div className="bg-gradient-to-r from-orange-50 to-red-50 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Thermometer className="h-8 w-8 text-orange-600" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">Suhu Saat Ini</p>
                        <p className="text-2xl font-bold text-orange-600">{device.temperature}°C</p>
                      </div>
                    </div>
                  </div>
                  <div className="mt-3">
                    <div className="flex justify-between text-xs text-gray-600 mb-1">
                      <span>Rendah</span>
                      <span>Optimal</span>
                      <span>Tinggi</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-orange-500 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${Math.min(100, (device.temperature / 40) * 100)}%` }}
                      ></div>
                    </div>
                  </div>
                </div>

                {/* Humidity Card */}
                <div className="bg-gradient-to-r from-cyan-50 to-blue-50 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Droplets className="h-8 w-8 text-cyan-600" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">Kelembapan</p>
                        <p className="text-2xl font-bold text-cyan-600">{device.humidity}%</p>
                      </div>
                    </div>
                  </div>
                  <div className="mt-3">
                    <div className="flex justify-between text-xs text-gray-600 mb-1">
                      <span>Kering</span>
                      <span>Optimal</span>
                      <span>Lembap</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-cyan-500 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${device.humidity}%` }}
                      ></div>
                    </div>
                  </div>
                </div>

                {/* Environmental Status */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 mb-3">Status Lingkungan</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Kondisi Suhu</span>
                      <span className={`text-sm font-medium ${
                        device.temperature >= 25 && device.temperature <= 30 
                          ? 'text-green-600' 
                          : 'text-yellow-600'
                      }`}>
                        {device.temperature >= 25 && device.temperature <= 30 ? 'Optimal' : 'Perlu Perhatian'}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Kondisi Kelembapan</span>
                      <span className={`text-sm font-medium ${
                        device.humidity >= 60 && device.humidity <= 80 
                          ? 'text-green-600' 
                          : 'text-yellow-600'
                      }`}>
                        {device.humidity >= 60 && device.humidity <= 80 ? 'Optimal' : 'Perlu Perhatian'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div className="p-6 border-t border-gray-200 bg-gray-50">
            <div className="flex space-x-3">
              <button
                onClick={loadHistory}
                disabled={loadingHistory}
                className="flex-1 bg-primary-600 text-white py-2 px-4 rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loadingHistory ? 'Loading...' : 'Refresh Data'}
              </button>
              <button
                onClick={onClose}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default DeviceDetail;