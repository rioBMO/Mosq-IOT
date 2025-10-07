import React, { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default markers in react-leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

/**
 * Custom marker icons based on device status
 */
const createCustomIcon = (status, aedesCount, isNew = false) => {
  const color = status === 'online' ? '#10b981' : '#ef4444';
  const pulse = status === 'online' ? 'animate-pulse' : '';
  const borderColor = isNew ? '#3b82f6' : 'white';
  const borderWidth = isNew ? '3px' : '2px';
  
  return L.divIcon({
    className: 'custom-div-icon',
    html: `
      <div class="relative">
        <div class="w-8 h-8 ${pulse}" style="background-color: ${color}; border: ${borderWidth} solid ${borderColor}; border-radius: 50%; box-shadow: 0 2px 6px rgba(0,0,0,0.3);"></div>
        <div class="absolute -top-1 -right-1 bg-red-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold" style="font-size: 10px;">
          ${aedesCount}
        </div>
        ${isNew ? '<div class="absolute -top-2 -left-2 bg-blue-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center animate-bounce" style="font-size: 8px;">!</div>' : ''}
      </div>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
  });
};

/**
 * Component to handle map center updates and click events
 */
const MapUpdater = ({ center, zoom, isAddMode, onMapClick }) => {
  const map = useMap();
  
  useEffect(() => {
    if (center && center.length === 2) {
      map.setView(center, zoom, { animate: true });
    }
  }, [map, center, zoom]);

  useEffect(() => {
    const handleMapClick = (e) => {
      if (isAddMode && onMapClick) {
        console.log('Map clicked:', e.latlng); // Debug log
        onMapClick({
          lat: e.latlng.lat,
          lng: e.latlng.lng
        });
      }
    };

    if (isAddMode && map) {
      console.log('Setting up map click listener'); // Debug log
      map.on('click', handleMapClick);
      map.getContainer().style.cursor = 'crosshair';
    } else if (map) {
      map.off('click', handleMapClick);
      map.getContainer().style.cursor = '';
    }

    return () => {
      if (map) {
        map.off('click', handleMapClick);
        map.getContainer().style.cursor = '';
      }
    };
  }, [map, isAddMode, onMapClick]);
  
  return null;
};

/**
 * MapView component for displaying device locations
 * Shows markers with status colors and aedes count badges
 * Supports adding new devices by clicking on map
 */
const MapView = ({ 
  devices = [], 
  onDeviceClick, 
  center, 
  zoom = 15, 
  isAddMode = false, 
  onMapClick 
}) => {
  const mapRef = useRef();

  /**
   * Handle marker click - center map and trigger callback
   */
  const handleMarkerClick = (device) => {
    if (onDeviceClick) {
      onDeviceClick(device);
    }
  };

  /**
   * Format device status for display
   */
  const formatStatus = (status) => {
    return status === 'online' ? 'Online' : 'Offline';
  };

  /**
   * Format timestamp for display
   */
  const formatLastUpdate = (timestamp) => {
    if (!timestamp) return 'No data';
    const date = new Date(timestamp);
    return date.toLocaleString('id-ID', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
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

  // Default center if not provided
  const mapCenter = center || [-6.896, 107.634];

  return (
    <div className="relative w-full h-full">
      <MapContainer
        ref={mapRef}
        center={mapCenter}
        zoom={zoom}
        scrollWheelZoom={true}
        style={{ height: '100%', width: '100%' }}
        className="rounded-lg"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {/* Map center updater */}
        <MapUpdater center={center} zoom={zoom} isAddMode={isAddMode} onMapClick={onMapClick} />
        
        {/* Device markers */}
        {devices.map((device) => (
          <Marker
            key={device.id}
            position={[device.lat, device.lng]}
            icon={createCustomIcon(device.status, device.aedes, device.isNew)}
            eventHandlers={{
              click: () => handleMarkerClick(device),
            }}
          >
            <Popup>
              <div className="p-2 min-w-[250px]">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center space-x-2">
                    <h3 className="font-semibold text-gray-900">{device.id}</h3>
                    {device.isNew && (
                      <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full font-medium">
                        Baru
                      </span>
                    )}
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    device.status === 'online' 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {formatStatus(device.status)}
                  </span>
                </div>
                
                <p className="text-sm text-gray-600 mb-3">{device.location}</p>
                
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-gray-500">Aedes:</span>
                    <span className="ml-1 font-medium text-red-600">{device.aedes}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Total:</span>
                    <span className="ml-1 font-medium">{device.total}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Persentase:</span>
                    <span className="ml-1 font-medium">
                      {calculateAedesPercentage(device.aedes, device.total)}%
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500">Suhu:</span>
                    <span className="ml-1 font-medium">{device.temperature}°C</span>
                  </div>
                </div>
                
                <div className="mt-3 pt-3 border-t border-gray-200">
                  <p className="text-xs text-gray-500">
                    Update: {formatLastUpdate(device.lastUpdate)}
                  </p>
                  <button
                    onClick={() => handleMarkerClick(device)}
                    className="mt-2 w-full bg-primary-600 text-white text-sm py-1 px-3 rounded hover:bg-primary-700 transition-colors"
                  >
                    Lihat Detail
                  </button>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
      
      {/* Map Legend */}
      <div className="absolute bottom-4 left-4 bg-white rounded-lg shadow-lg p-3" style={{ zIndex: 1000 }}>
        <h4 className="text-sm font-medium text-gray-900 mb-2">Legenda</h4>
        <div className="space-y-1">
          <div className="flex items-center space-x-2 text-xs">
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            <span>Device Online</span>
          </div>
          <div className="flex items-center space-x-2 text-xs">
            <div className="w-3 h-3 bg-red-500 rounded-full"></div>
            <span>Device Offline</span>
          </div>
          <div className="flex items-center space-x-2 text-xs">
            <div className="w-3 h-3 bg-blue-500 rounded-full border-2 border-blue-300"></div>
            <span>Device Baru</span>
          </div>
          <div className="flex items-center space-x-2 text-xs">
            <div className="w-4 h-4 bg-red-600 text-white rounded-full flex items-center justify-center" style={{fontSize: '8px'}}>
              #
            </div>
            <span>Jumlah Aedes</span>
          </div>
        </div>
      </div>

      {/* Device Counter */}
      <div className="absolute top-4 right-4 bg-white rounded-lg shadow-lg p-3" style={{ zIndex: 1000 }}>
        <div className="text-sm">
          <span className="text-gray-600">Total Perangkat: </span>
          <span className="font-medium">{devices.length}</span>
        </div>
        <div className="text-sm">
          <span className="text-gray-600">Online: </span>
          <span className="font-medium text-green-600">
            {devices.filter(d => d.status === 'online').length}
          </span>
        </div>
        <div className="text-sm">
          <span className="text-gray-600">Offline: </span>
          <span className="font-medium text-red-600">
            {devices.filter(d => d.status === 'offline').length}
          </span>
        </div>
      </div>

      {/* Add Mode Indicator */}
      {isAddMode && (
        <div className="absolute top-4 left-1/2 transform -translate-x-1/2 bg-blue-600 text-white rounded-lg shadow-lg p-3 animate-pulse" style={{ zIndex: 1001 }}>
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-white rounded-full animate-ping"></div>
            <span className="text-sm font-medium">Klik pada map untuk menambah MosQ Trap</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default MapView;