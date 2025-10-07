import React from 'react';
import { Wifi, WifiOff, RotateCcw, Clock, AlertCircle } from 'lucide-react';

/**
 * ConnectionStatus component - Shows real-time connection status
 * Displays WebSocket/polling status and last update time
 */
const ConnectionStatus = ({ status, lastUpdate, onRefresh }) => {
  /**
   * Get status configuration based on connection state
   */
  const getStatusConfig = () => {
    switch (status) {
      case 'connected':
        return {
          icon: Wifi,
          color: 'text-green-600',
          bgColor: 'bg-green-50',
          borderColor: 'border-green-200',
          text: 'Connected',
          description: 'Real-time updates active'
        };
      case 'polling':
        return {
          icon: Clock,
          color: 'text-yellow-600',
          bgColor: 'bg-yellow-50',
          borderColor: 'border-yellow-200',
          text: 'Polling',
          description: 'Fallback mode (30s interval)'
        };
      case 'error':
        return {
          icon: AlertCircle,
          color: 'text-red-600',
          bgColor: 'bg-red-50',
          borderColor: 'border-red-200',
          text: 'Connection Error',
          description: 'Unable to connect to server'
        };
      case 'disconnected':
      default:
        return {
          icon: WifiOff,
          color: 'text-gray-600',
          bgColor: 'bg-gray-50',
          borderColor: 'border-gray-200',
          text: 'Disconnected',
          description: 'No active connection'
        };
    }
  };

  /**
   * Format last update time
   */
  const formatLastUpdate = () => {
    if (!lastUpdate) return 'Never';
    
    const now = new Date();
    const updateTime = new Date(lastUpdate);
    const diffMs = now - updateTime;
    const diffSeconds = Math.floor(diffMs / 1000);
    const diffMinutes = Math.floor(diffSeconds / 60);
    
    if (diffSeconds < 30) return 'Just now';
    if (diffSeconds < 60) return `${diffSeconds}s ago`;
    if (diffMinutes < 60) return `${diffMinutes}m ago`;
    
    return updateTime.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const config = getStatusConfig();
  const StatusIcon = config.icon;

  return (
    <div className={`
      flex items-center space-x-3 px-3 py-2 rounded-lg border
      ${config.bgColor} ${config.borderColor}
    `}>
      {/* Status Indicator */}
      <div className="flex items-center space-x-2">
        <div className="relative">
          <StatusIcon className={`h-4 w-4 ${config.color}`} />
          {status === 'connected' && (
            <div className="absolute -top-1 -right-1 w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          )}
        </div>
        
        <div className="flex flex-col">
          <span className={`text-xs font-medium ${config.color}`}>
            {config.text}
          </span>
          <span className="text-xs text-gray-500">
            {config.description}
          </span>
        </div>
      </div>

      {/* Last Update */}
      <div className="hidden sm:flex flex-col items-end text-xs">
        <span className="text-gray-600">Last update</span>
        <span className="text-gray-500">{formatLastUpdate()}</span>
      </div>

      {/* Refresh Button */}
      <button
        onClick={onRefresh}
        className="p-1 text-gray-500 hover:text-gray-700 hover:bg-white hover:bg-opacity-50 rounded transition-colors"
        title="Refresh connection"
      >
        <RotateCcw className="h-3 w-3" />
      </button>
    </div>
  );
};

export default ConnectionStatus;