import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

// Demo users - In production, this should be in backend/database
const DEMO_USERS = [
  { 
    username: 'admin', 
    password: 'admin123', 
    name: 'Administrator', 
    role: 'admin',
    organization: 'Dinas Kesehatan'
  },
  { 
    username: 'user', 
    password: 'user123', 
    name: 'User', 
    role: 'admin',
    organization: 'Dinas Kesehatan'
  },
];

// Demo device IDs for public users - In production, validate against database
const DEMO_DEVICE_IDS = [
  { deviceId: 'MOSQ-001', password: 'device001', owner: 'Budi Santoso', address: 'Jl. Merdeka No. 123' },
  { deviceId: 'MOSQ-002', password: 'device002', owner: 'Siti Nurhaliza', address: 'Jl. Sudirman No. 45' },
  { deviceId: 'MOSQ-003', password: 'device003', owner: 'Ahmad Rizki', address: 'Jl. Gatot Subroto No. 67' },
];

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
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 500));

    // Find user with matching credentials
    const foundUser = DEMO_USERS.find(
      u => u.username === username && u.password === password
    );

    if (foundUser) {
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
  };

  // Login function for public users (device owners)
  const loginAsPublic = async (deviceId, password) => {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 500));

    // Find device with matching credentials
    const foundDevice = DEMO_DEVICE_IDS.find(
      d => d.deviceId === deviceId && d.password === password
    );

    if (foundDevice) {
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
