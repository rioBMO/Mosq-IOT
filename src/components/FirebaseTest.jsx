import React, { useState, useEffect } from 'react';
import firebaseService from '../firebase/database';
import { useFirebaseStats, useFirebaseCaptures } from '../hooks/useFirebase';

/**
 * Firebase Test Component - untuk memastikan koneksi berjalan
 */
const FirebaseTest = () => {
  const [testStatus, setTestStatus] = useState('idle');
  const [connectionStatus, setConnectionStatus] = useState('testing');
  const { stats, loading: statsLoading } = useFirebaseStats();
  const { captures, loading: capturesLoading } = useFirebaseCaptures(10);

  // Test Firebase connection
  useEffect(() => {
    const testConnection = async () => {
      try {
        setConnectionStatus('connecting');
        
        // Test database write
        await firebaseService.updateSystemStats();
        
        setConnectionStatus('connected');
        setTestStatus('success');
      } catch (error) {
        console.error('Firebase connection test failed:', error);
        setConnectionStatus('error');
        setTestStatus('error');
      }
    };

    testConnection();
  }, []);

  // Create mock data untuk testing
  const createMockData = async () => {
    try {
      setTestStatus('creating');
      await firebaseService.createMockData();
      setTestStatus('mock-created');
    } catch (error) {
      console.error('Error creating mock data:', error);
      setTestStatus('error');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'connected': return 'text-green-600';
      case 'connecting': return 'text-yellow-600';
      case 'error': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'connected': return '✅';
      case 'connecting': return '🔄';
      case 'error': return '❌';
      default: return '⏳';
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-lg">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">🔥 Firebase Connection Test</h2>
      
      {/* Connection Status */}
      <div className="mb-6 p-4 bg-gray-50 rounded-lg">
        <h3 className="text-lg font-semibold mb-3">Connection Status</h3>
        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <span>{getStatusIcon(connectionStatus)}</span>
            <span className={`font-medium ${getStatusColor(connectionStatus)}`}>
              Firebase Realtime Database: {connectionStatus}
            </span>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="mb-6 p-4 bg-blue-50 rounded-lg">
        <h3 className="text-lg font-semibold mb-3">📊 Real-time Stats</h3>
        {statsLoading ? (
          <p className="text-gray-600">Loading stats...</p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-600">{stats.total_captures}</p>
              <p className="text-sm text-gray-600">Total Captures</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-red-600">{stats.dbd_count || stats.aedes_count}</p>
              <p className="text-sm text-gray-600">DBD Count</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-green-600">{stats.non_dbd_count || stats.non_aedes_count}</p>
              <p className="text-sm text-gray-600">Non-DBD Count</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-purple-600">{stats.dbd_percentage || stats.aedes_percentage}%</p>
              <p className="text-sm text-gray-600">DBD Percentage</p>
            </div>
          </div>
        )}
      </div>

      {/* Captures Section */}
      <div className="mb-6 p-4 bg-green-50 rounded-lg">
        <h3 className="text-lg font-semibold mb-3">📸 Recent Captures</h3>
        {capturesLoading ? (
          <p className="text-gray-600">Loading captures...</p>
        ) : captures.length > 0 ? (
          <div className="space-y-2 max-h-40 overflow-y-auto">
            {captures.slice(0, 5).map((capture, index) => (
              <div key={capture.id} className="flex items-center justify-between p-2 bg-white rounded border">
                <div className="flex items-center space-x-3">
                  <span className="text-sm font-medium">{capture.device_id}</span>
                  <span className={`px-2 py-1 rounded text-xs ${
                    (capture.label === 'aedes' || capture.label === 'dbd') ? 'bg-red-100 text-red-800' :
                    (capture.label === 'non_aedes' || capture.label === 'non_dbd') ? 'bg-green-100 text-green-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {capture.label === 'dbd' ? 'DBD' : 
                     capture.label === 'non_dbd' ? 'Non-DBD' :
                     capture.label === 'aedes' ? 'DBD' :
                     capture.label === 'non_aedes' ? 'Non-DBD' :
                     capture.label || 'Pending'}
                  </span>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-500">
                    {capture.temperature}°C, {capture.humidity}%
                  </p>
                  <p className="text-xs text-gray-400">
                    {new Date(capture.created_at).toLocaleTimeString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-600">No captures yet. Create mock data to test.</p>
        )}
      </div>

      {/* Test Actions */}
      <div className="space-y-4">
        <button
          onClick={createMockData}
          disabled={testStatus === 'creating'}
          className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {testStatus === 'creating' ? '🔄 Creating Mock Data...' : '🎲 Create Mock Data'}
        </button>

        {testStatus === 'mock-created' && (
          <div className="p-4 bg-green-100 border border-green-400 rounded-lg">
            <p className="text-green-800">
              ✅ Mock data created successfully! Check the stats and captures above.
            </p>
          </div>
        )}

        {testStatus === 'error' && (
          <div className="p-4 bg-red-100 border border-red-400 rounded-lg">
            <p className="text-red-800">
              ❌ Error occurred. Check console for details.
            </p>
          </div>
        )}
      </div>

      {/* Environment Info */}
      <div className="mt-6 p-4 bg-gray-100 rounded-lg">
        <h3 className="text-lg font-semibold mb-2">🔧 Environment Info</h3>
        <div className="text-sm text-gray-600 space-y-1">
          <p><strong>Project ID:</strong> {process.env.REACT_APP_FIREBASE_PROJECT_ID}</p>
          <p><strong>Database URL:</strong> {process.env.REACT_APP_FIREBASE_DATABASE_URL}</p>
          <p><strong>Storage Bucket:</strong> {process.env.REACT_APP_FIREBASE_STORAGE_BUCKET}</p>
        </div>
      </div>
    </div>
  );
};

export default FirebaseTest;