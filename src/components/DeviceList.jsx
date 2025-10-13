import React from 'react';
import { 
  MapPin, 
  Bug, 
  Activity, 
  Thermometer, 
  Droplets,
  Clock,
  ChevronRight,
  Home
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import useUserPermissions from '../hooks/useUserPermissions';

/**
 * DeviceList component - Shows a list of all devices with key metrics
 * Allows selection and displays status indicators
 */
const DeviceList = ({ devices = [], onDeviceSelect, selectedDevice }) => {
  const { isPublic } = useAuth();
  const permissions = useUserPermissions(devices);
  /**
   * Format timestamp for display
   */
  const formatLastUpdate = (timestamp) => {
    if (!timestamp) return 'No data';
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'Baru saja';
    if (diffMins < 60) return `${diffMins} menit lalu`;
    
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} jam lalu`;
    
    return date.toLocaleDateString('id-ID');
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
      ? 'bg-pumpkin-100 text-pumpkin-800 border-pumpkin-200' 
      : 'bg-red-100 text-red-800 border-red-200';
  };

  /**
   * Get priority level based on aedes count
   */
  const getPriorityLevel = (aedes, total) => {
    const percentage = calculateAedesPercentage(aedes, total);
    if (percentage >= 70) return { level: 'High', color: 'text-red-600' };
    if (percentage >= 40) return { level: 'Medium', color: 'text-yellow-600' };
    return { level: 'Low', color: 'text-green-600' };
  };

  if (devices.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Daftar Perangkat</h2>
        <div className="text-center py-8">
          <Bug className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">Tidak ada perangkat</h3>
          <p className="mt-1 text-sm text-gray-500">
            Belum ada perangkat yang terdaftar dalam sistem.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-anti_flash_white-400 rounded-lg shadow-sm h-[400px] sm:h-[500px] lg:h-[600px] flex flex-col border border-anti_flash_white-300">
      {/* Header */}
      <div className="p-3 sm:p-6 border-b border-anti_flash_white-300 flex-shrink-0">
        <div className="flex items-center justify-between">
          <h2 className="text-sm sm:text-lg font-semibold text-polynesian_blue-500">Daftar Perangkat</h2>
          <span className="text-xs sm:text-sm text-bice_blue-400">{devices.length} perangkat</span>
        </div>
        
        {/* Summary Stats */}
        <div className="grid grid-cols-2 gap-2 sm:gap-3 mt-3 sm:mt-4">
          <div className="text-center p-2 bg-pumpkin-100 rounded-lg">
            <p className="text-[10px] sm:text-xs text-pumpkin-600 font-medium">Online</p>
            <p className="text-base sm:text-lg font-bold text-pumpkin-700">
              {devices.filter(d => d.status === 'online').length}
            </p>
          </div>
          <div className="text-center p-2 bg-red-50 rounded-lg">
            <p className="text-[10px] sm:text-xs text-red-600 font-medium">Offline</p>
            <p className="text-base sm:text-lg font-bold text-red-700">
              {devices.filter(d => d.status === 'offline').length}
            </p>
          </div>
        </div>
      </div>

      {/* Device List */}
      <div className="flex-1 overflow-y-auto custom-scrollbar">
        <div className="divide-y divide-anti_flash_white-300">
          {devices.map((device) => {
            const priority = getPriorityLevel(device.aedes, device.total);
            const isSelected = selectedDevice && selectedDevice.id === device.id;
            const isOwned = isPublic && permissions.isOwner(device.id);
            
            return (
              <div
                key={device.id}
                onClick={() => onDeviceSelect && onDeviceSelect(device)}
                className={`
                  p-3 sm:p-4 cursor-pointer transition-all duration-200 hover:bg-anti_flash_white-600
                  ${isSelected ? 'bg-bice_blue-100 border-l-4 border-bice_blue-500' : ''}
                  ${isOwned ? 'bg-green-50 border-l-4 border-green-500' : ''}
                `}
              >
                {/* Device Header */}
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-1 sm:space-x-2 flex-wrap">
                    <h3 className="font-medium text-sm sm:text-base text-polynesian_blue-500 truncate max-w-[100px] sm:max-w-none">{device.id}</h3>
                    {isOwned && (
                      <span className="px-1.5 sm:px-2 py-0.5 sm:py-1 bg-green-200 text-green-800 text-[10px] sm:text-xs rounded-full font-medium flex items-center gap-1">
                        <Home className="h-2 w-2 sm:h-3 sm:w-3" />
                        <span className="hidden sm:inline">Alat Saya</span>
                      </span>
                    )}
                    {device.isNew && (
                      <span className="px-1.5 sm:px-2 py-0.5 sm:py-1 bg-pumpkin-200 text-pumpkin-800 text-[10px] sm:text-xs rounded-full font-medium animate-pulse">
                        Baru
                      </span>
                    )}
                    <span className={`px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-xs font-medium border ${getStatusColor(device.status)}`}>
                      {device.status === 'online' ? 'Online' : 'Offline'}
                    </span>
                  </div>
                  <ChevronRight className="h-3 w-3 sm:h-4 sm:w-4 text-bice_blue-400 flex-shrink-0" />
                </div>

                {/* Location */}
                <div className="flex items-center space-x-1 mb-2 sm:mb-3">
                  <MapPin className="h-3 w-3 text-bice_blue-400 flex-shrink-0" />
                  <span className="text-[10px] sm:text-xs text-bice_blue-300 truncate">{device.location}</span>
                </div>

                {/* Metrics Grid */}
                <div className="grid grid-cols-2 gap-1 sm:gap-2 text-[10px] sm:text-xs">
                  <div className="flex items-center space-x-1">
                    <Bug className="h-3 w-3 text-red-500" />
                    <span className="text-bice_blue-400">Aedes:</span>
                    <span className="font-medium text-red-600">{device.aedes}</span>
                  </div>
                  
                  <div className="flex items-center space-x-1">
                    <Activity className="h-3 w-3 text-bice_blue-500" />
                    <span className="text-bice_blue-400">Total:</span>
                    <span className="font-medium text-polynesian_blue-400">{device.total}</span>
                  </div>
                  
                  <div className="flex items-center space-x-1">
                    <Thermometer className="h-3 w-3 text-orange-500" />
                    <span className="text-bice_blue-400">Suhu:</span>
                    <span className="font-medium text-polynesian_blue-400">{device.temperature}°C</span>
                  </div>
                  
                  <div className="flex items-center space-x-1">
                    <Droplets className="h-3 w-3 text-cyan-500" />
                    <span className="text-bice_blue-400">RH:</span>
                    <span className="font-medium text-polynesian_blue-400">{device.humidity}%</span>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mt-3">
                  <div className="flex justify-between items-center text-xs mb-1">
                    <span className="text-bice_blue-400">Persentase Aedes</span>
                    <span className={`font-medium ${priority.color}`}>
                      {calculateAedesPercentage(device.aedes, device.total)}%
                    </span>
                  </div>
                  <div className="w-full bg-silver-400 rounded-full h-1.5">
                    <div 
                      className={`h-1.5 rounded-full transition-all duration-300 ${
                        priority.level === 'High' ? 'bg-red-500' :
                        priority.level === 'Medium' ? 'bg-yellow-500' : 'bg-green-500'
                      }`}
                      style={{ 
                        width: `${Math.min(100, calculateAedesPercentage(device.aedes, device.total))}%` 
                      }}
                    ></div>
                  </div>
                </div>

                {/* Priority & Last Update */}
                <div className="flex justify-between items-center mt-3 pt-2 border-t border-anti_flash_white-300">
                  <div className="flex items-center space-x-1">
                    <span className="text-xs text-bice_blue-400">Prioritas:</span>
                    <span className={`text-xs font-medium ${priority.color}`}>
                      {priority.level}
                    </span>
                  </div>
                  
                  <div className="flex items-center space-x-1">
                    <Clock className="h-3 w-3 text-bice_blue-400" />
                    <span className="text-xs text-bice_blue-400">
                      {formatLastUpdate(device.lastUpdate)}
                    </span>
                  </div>
                </div>

                {/* Alert Badge for High Priority */}
                {priority.level === 'High' && (
                  <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded-md">
                    <p className="text-xs text-red-800 font-medium">
                      ⚠️ Perhatian: Tingkat Aedes tinggi!
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer Summary */}
      <div className="p-4 border-t border-gray-200 bg-gray-50">
        <div className="text-xs text-gray-600 space-y-1">
          <div className="flex justify-between">
            <span>Total Aedes:</span>
            <span className="font-medium text-red-600">
              {devices.reduce((sum, device) => sum + device.aedes, 0)}
            </span>
          </div>
          <div className="flex justify-between">
            <span>Total Tangkapan:</span>
            <span className="font-medium">
              {devices.reduce((sum, device) => sum + device.total, 0)}
            </span>
          </div>
          <div className="flex justify-between">
            <span>Rata-rata Suhu:</span>
            <span className="font-medium">
              {devices.length > 0 
                ? (devices.reduce((sum, device) => sum + device.temperature, 0) / devices.length).toFixed(1)
                : 0
              }°C
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeviceList;