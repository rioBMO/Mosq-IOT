import React from 'react';
import { useFirebaseCaptures } from '../hooks/useFirebase';
import { Camera, Clock, ThermometerSun, Droplets } from 'lucide-react';

/**
 * Firebase Data Viewer Component - untuk menampilkan captures data
 */
const FirebaseDataViewer = () => {
  const { captures, loading } = useFirebaseCaptures(10);

  if (loading) {
    return (
      <div className="bg-anti_flash_white-500 rounded-lg shadow-sm p-4 h-[300px] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pumpkin-500 mx-auto mb-2"></div>
          <p className="text-bice_blue-400">Loading Firebase data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-anti_flash_white-500 rounded-lg shadow-sm p-4 h-[300px] flex flex-col">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-polynesian_blue-500 flex items-center">
          <Camera className="h-5 w-5 mr-2" />
          Recent Captures
        </h3>
        <span className="text-sm text-bice_blue-400">
          {captures.length} total
        </span>
      </div>

      <div className="flex-1 overflow-y-auto space-y-2">
        {captures.length > 0 ? (
          captures.map((capture) => (
            <div
              key={capture.id}
              className="bg-white p-3 rounded-lg border border-silver-500 hover:bg-silver-800 transition-colors"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-medium text-polynesian_blue-500">
                    {capture.device_id}
                  </span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    (capture.label === 'aedes' || capture.label === 'dbd')
                      ? 'bg-red-100 text-red-800' 
                      : (capture.label === 'non_aedes' || capture.label === 'non_dbd')
                      ? 'bg-green-100 text-green-800'
                      : 'bg-gray-100 text-gray-800'
                  }`}>
                    {(capture.label === 'aedes' || capture.label === 'dbd') ? '🦟 DBD' : 
                     (capture.label === 'non_aedes' || capture.label === 'non_dbd') ? '🪰 Non-DBD' : 
                     '⏳ Processing'}
                  </span>
                </div>
                <div className="flex items-center text-xs text-bice_blue-400">
                  <Clock className="h-3 w-3 mr-1" />
                  {new Date(capture.created_at).toLocaleTimeString('id-ID')}
                </div>
              </div>

              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center space-x-3">
                  <div className="flex items-center">
                    <ThermometerSun className="h-3 w-3 text-orange-500 mr-1" />
                    <span className="text-gray-600">{capture.temperature}°C</span>
                  </div>
                  <div className="flex items-center">
                    <Droplets className="h-3 w-3 text-cyan-500 mr-1" />
                    <span className="text-gray-600">{capture.humidity}%</span>
                  </div>
                </div>
                
                {capture.confidence && (
                  <div className="text-gray-500">
                    {Math.round(capture.confidence * 100)}% confidence
                  </div>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-gray-400">
            <Camera className="h-12 w-12 mb-2 opacity-50" />
            <p className="text-sm">No captures data yet</p>
            <p className="text-xs">Create mock data from Firebase Test</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default FirebaseDataViewer;