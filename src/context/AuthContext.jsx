import React, { createContext, useContext, useState, useEffect } from 'react';
import firebaseService from '../firebase/database';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check if user is already logged in (from localStorage)
  useEffect(() => {
    const savedUser = localStorage.getItem('mosq_user');
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (error) {
        console.error('Error parsing saved user:', error);
        localStorage.removeItem('mosq_user');
      }
    }
    setIsLoading(false);
  }, []);

  // Login function for admin users
  const login = async (username, password) => {
    try {
      // Get user from Firebase
      const foundUser = await firebaseService.getAdminUser(username);

      if (foundUser && foundUser.password === password) {
        // Remove password before storing
        const userWithoutPassword = {
          username: foundUser.username,
          name: foundUser.name,
          role: foundUser.role,
          organization: foundUser.organization
        };
        
        setUser(userWithoutPassword);
        localStorage.setItem('mosq_user', JSON.stringify(userWithoutPassword));
        return true;
      }

      return false;
    } catch (error) {
      console.error('Login error:', error);
      return false;
    }
  };

  // Login function for public users (device owners)
  const loginAsPublic = async (deviceId, password) => {
    try {
      // Get device user from Firebase
      const foundDevice = await firebaseService.getPublicUser(deviceId);

      if (foundDevice && foundDevice.password === password) {
        // Create public user object
        const publicUser = {
          username: deviceId,
          name: foundDevice.owner,
          role: 'public',
          deviceId: deviceId,
          address: foundDevice.address,
          organization: 'Masyarakat Umum'
        };
        
        setUser(publicUser);
        localStorage.setItem('mosq_user', JSON.stringify(publicUser));
        return true;
      }

      return false;
    } catch (error) {
      console.error('Login error:', error);
      return false;
    }
  };

  // Logout function
  const logout = () => {
    setUser(null);
    localStorage.removeItem('mosq_user');
  };

  const value = {
    user,
    login,
    loginAsPublic,
    logout,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'admin',
    isPublic: user?.role === 'public',
    isLoading
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook to use auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export default AuthContext;
