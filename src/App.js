import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import ProtectedRoute from './components/ProtectedRoute';
import ErrorBoundary from './components/UI/ErrorBoundary';
import { initializeDemoUsers, checkUsersExist } from './firebase/initUsers';
import './App.css';

// Import cleanup utilities for development
import './utils/cleanupFirebase';

// Load user management tools in development
if (process.env.NODE_ENV === 'development') {
  import('./firebase/userManagement');
}

function App() {
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    // Auto-initialize demo users if not exist
    const setupUsers = async () => {
      try {
        const usersExist = await checkUsersExist();
        if (!usersExist) {
          console.log('📝 Demo users not found, initializing...');
          await initializeDemoUsers();
        } else {
          console.log('✅ Demo users already exist');
        }
        setIsInitialized(true);
      } catch (error) {
        console.error('Error during initialization:', error);
        setIsInitialized(true); // Continue anyway
      }
    };

    setupUsers();
  }, []);

  if (!isInitialized) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Initializing application...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="App">
      <ErrorBoundary>
        <AuthProvider>
          <Router>
            <Routes>
              {/* Redirect root to login */}
              <Route path="/" element={<Navigate to="/login" replace />} />
              
              {/* Login Route */}
              <Route path="/login" element={<Login />} />
              
              {/* Protected Dashboard Route */}
              <Route 
                path="/dashboard" 
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                } 
              />
              
              {/* Catch all - redirect to login */}
              <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
          </Router>
        </AuthProvider>
      </ErrorBoundary>
    </div>
  );
}

export default App;