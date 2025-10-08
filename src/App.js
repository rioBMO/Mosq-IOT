import React, { useState } from 'react';
import Dashboard from './components/Dashboard';
import FirebaseTest from './components/FirebaseTest';
import ErrorBoundary from './components/UI/ErrorBoundary';
import './App.css';

// Import cleanup utilities for development
import './utils/cleanupFirebase';

function App() {
  const [showTest, setShowTest] = useState(true); // Set to false after testing

  return (
    <div className="App">
      <ErrorBoundary>
        {showTest ? (
          <div className="min-h-screen bg-gray-100 py-8">
            <div className="max-w-6xl mx-auto px-4">
              <div className="mb-4 text-center">
                <button
                  onClick={() => setShowTest(false)}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                >
                  🚀 Go to Dashboard
                </button>
              </div>
              <FirebaseTest />
            </div>
          </div>
        ) : (
          <div>
            <div className="fixed top-4 right-4 z-50">
              <button
                onClick={() => setShowTest(true)}
                className="px-3 py-1 bg-gray-600 text-white text-sm rounded hover:bg-gray-700"
              >
                🔧 Test Firebase
              </button>
            </div>
            <Dashboard />
          </div>
        )}
      </ErrorBoundary>
    </div>
  );
}

export default App;