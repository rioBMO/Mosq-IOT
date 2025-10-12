import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, User, AlertCircle, Shield, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const navigate = useNavigate();
  const { login, loginAsPublic } = useAuth();
  
  const [loginType, setLoginType] = useState('admin'); // 'admin' or 'public'
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    deviceId: '',
    devicePassword: ''
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError(''); // Clear error when user types
  };

  const handleLoginTypeChange = (type) => {
    setLoginType(type);
    setError('');
    // Clear form when switching
    setFormData({
      username: '',
      password: '',
      deviceId: '',
      devicePassword: ''
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      let success = false;

      if (loginType === 'admin') {
        // Validate admin input
        if (!formData.username || !formData.password) {
          setError('Username dan password harus diisi');
          setIsLoading(false);
          return;
        }
        success = await login(formData.username, formData.password);
        if (!success) {
          setError('Username atau password salah');
        }
      } else {
        // Validate public user input
        if (!formData.deviceId || !formData.devicePassword) {
          setError('Device ID dan password harus diisi');
          setIsLoading(false);
          return;
        }
        success = await loginAsPublic(formData.deviceId, formData.devicePassword);
        if (!success) {
          setError('Device ID atau password salah. Periksa label di alat MosQ Anda.');
        }
      }
      
      if (success) {
        navigate('/dashboard');
      }
    } catch (err) {
      setError('Terjadi kesalahan, silakan coba lagi');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        {/* Logo and Title */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-full mb-4">
            <span className="text-3xl">🦟</span>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            MosQ IoT Dashboard
          </h1>
          <p className="text-gray-600">
            Sistem Monitoring Perangkap Nyamuk DBD
          </p>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Login
          </h2>
          <p className="text-sm text-gray-600 mb-6">
            Pilih jenis akun untuk melanjutkan
          </p>

          {/* Login Type Selector */}
          <div className="flex gap-3 mb-6">
            <button
              type="button"
              onClick={() => handleLoginTypeChange('admin')}
              className={`flex-1 p-4 rounded-lg border-2 transition-all ${
                loginType === 'admin'
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <Shield className={`h-6 w-6 mx-auto mb-2 ${
                loginType === 'admin' ? 'text-blue-600' : 'text-gray-400'
              }`} />
              <div className={`font-medium ${
                loginType === 'admin' ? 'text-blue-900' : 'text-gray-700'
              }`}>
                Admin
              </div>
              <div className="text-xs text-gray-500 mt-1">
                Dinas Kesehatan
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleLoginTypeChange('public')}
              className={`flex-1 p-4 rounded-lg border-2 transition-all ${
                loginType === 'public'
                  ? 'border-green-500 bg-green-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <Users className={`h-6 w-6 mx-auto mb-2 ${
                loginType === 'public' ? 'text-green-600' : 'text-gray-400'
              }`} />
              <div className={`font-medium ${
                loginType === 'public' ? 'text-green-900' : 'text-gray-700'
              }`}>
                Masyarakat
              </div>
              <div className="text-xs text-gray-500 mt-1">
                Pemilik Alat
              </div>
            </button>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start">
              <AlertCircle className="w-5 h-5 text-red-600 mr-2 flex-shrink-0 mt-0.5" />
              <span className="text-sm text-red-800">{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {loginType === 'admin' ? (
              <>
                {/* Admin Login Fields */}
                <div>
                  <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-2">
                    Username
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <User className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="text"
                      id="username"
                      name="username"
                      value={formData.username}
                      onChange={handleChange}
                      className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                      placeholder="Masukkan username"
                      disabled={isLoading}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                    Password
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="password"
                      id="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                      placeholder="Masukkan password"
                      disabled={isLoading}
                    />
                  </div>
                </div>
              </>
            ) : (
              <>
                {/* Public User Login Fields */}
                <div>
                  <label htmlFor="deviceId" className="block text-sm font-medium text-gray-700 mb-2">
                    Device ID
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <User className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="text"
                      id="deviceId"
                      name="deviceId"
                      value={formData.deviceId}
                      onChange={handleChange}
                      className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition"
                      placeholder="Contoh: MOSQ-001"
                      disabled={isLoading}
                    />
                  </div>
                  <p className="mt-1 text-xs text-gray-500">
                    Device ID tertera pada label alat MosQ Anda
                  </p>
                </div>

                <div>
                  <label htmlFor="devicePassword" className="block text-sm font-medium text-gray-700 mb-2">
                    Password
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="password"
                      id="devicePassword"
                      name="devicePassword"
                      value={formData.devicePassword}
                      onChange={handleChange}
                      className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition"
                      placeholder="Masukkan password alat"
                      disabled={isLoading}
                    />
                  </div>
                  <p className="mt-1 text-xs text-gray-500">
                    Password tertera pada label alat MosQ Anda
                  </p>
                </div>
              </>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className={`w-full py-3 px-4 rounded-lg font-medium focus:outline-none focus:ring-2 focus:ring-offset-2 transition disabled:opacity-50 disabled:cursor-not-allowed ${
                loginType === 'admin'
                  ? 'bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500'
                  : 'bg-green-600 text-white hover:bg-green-700 focus:ring-green-500'
              }`}
            >
              {isLoading ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Loading...
                </span>
              ) : (
                `Login sebagai ${loginType === 'admin' ? 'Admin' : 'Masyarakat'}`
              )}
            </button>
          </form>

          {/* Demo Credentials Info */}
          <div className={`mt-6 p-4 border-2 rounded-lg ${
            loginType === 'admin' 
              ? 'bg-blue-50 border-blue-200'
              : 'bg-green-50 border-green-200'
          }`}>
            <p className={`text-sm font-medium mb-2 ${
              loginType === 'admin' ? 'text-blue-800' : 'text-green-800'
            }`}>
              💡 {loginType === 'admin' ? 'Demo Admin:' : 'Demo Device ID:'}
            </p>
            <div className={`text-xs space-y-1 ${
              loginType === 'admin' ? 'text-blue-700' : 'text-green-700'
            }`}>
              {loginType === 'admin' ? (
                <>
                  <p><strong>Username:</strong> admin</p>
                  <p><strong>Password:</strong> admin123</p>
                </>
              ) : (
                <>
                  <p><strong>Device ID:</strong> MOSQ-001</p>
                  <p><strong>Password:</strong> device001</p>
                  <p className="text-xs text-gray-600 mt-2">
                    (MOSQ-002/device002 dan MOSQ-003/device003 juga tersedia)
                  </p>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-6 text-sm text-gray-600">
          <p>© 2025 MosQ IoT System | KMIPN 2025</p>
          <p className="mt-1">Politeknik Negeri Bandung</p>
        </div>
      </div>
    </div>
  );
};

export default Login;
