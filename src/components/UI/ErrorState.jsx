import React from 'react';
import { WifiOff, RefreshCw, AlertCircle, Zap } from 'lucide-react';

/**
 * ErrorState component - Shows network/API error states with recovery options
 * Provides specific error messages and actionable recovery steps
 */
const ErrorState = ({ 
  error, 
  onRetry, 
  isRetrying = false, 
  type = 'network',
  title,
  description,
  showRetry = true,
  className = '' 
}) => {
  const getErrorConfig = () => {
    switch (type) {
      case 'network':
        return {
          icon: WifiOff,
          iconColor: 'text-red-600',
          iconBg: 'bg-red-100',
          title: title || 'Koneksi Terputus',
          description: description || 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
          actionText: 'Coba Lagi'
        };
      case 'data':
        return {
          icon: AlertCircle,
          iconColor: 'text-yellow-600',
          iconBg: 'bg-yellow-100',
          title: title || 'Data Tidak Tersedia',
          description: description || 'Tidak dapat memuat data. Server mungkin sedang maintenance.',
          actionText: 'Muat Ulang'
        };
      case 'timeout':
        return {
          icon: Zap,
          iconColor: 'text-orange-600',
          iconBg: 'bg-orange-100',
          title: title || 'Request Timeout',
          description: description || 'Permintaan memakan waktu terlalu lama. Silakan coba lagi.',
          actionText: 'Coba Lagi'
        };
      default:
        return {
          icon: AlertCircle,
          iconColor: 'text-red-600',
          iconBg: 'bg-red-100',
          title: title || 'Terjadi Kesalahan',
          description: description || error?.message || 'Kesalahan tidak diketahui.',
          actionText: 'Coba Lagi'
        };
    }
  };

  const config = getErrorConfig();
  const IconComponent = config.icon;

  return (
    <div className={`flex flex-col items-center justify-center p-8 text-center ${className}`}>
      {/* Error Icon */}
      <div className={`w-16 h-16 ${config.iconBg} rounded-full flex items-center justify-center mb-4`}>
        <IconComponent className={`w-8 h-8 ${config.iconColor}`} />
      </div>

      {/* Error Title */}
      <h3 className="text-lg font-semibold text-polynesian_blue-500 mb-2">
        {config.title}
      </h3>

      {/* Error Description */}
      <p className="text-bice_blue-400 mb-6 max-w-sm">
        {config.description}
      </p>

      {/* Error Details (Development) */}
      {process.env.NODE_ENV === 'development' && error && (
        <details className="mb-4 p-3 bg-gray-100 rounded text-left text-xs max-w-full overflow-auto">
          <summary className="cursor-pointer font-medium text-gray-700 mb-2">
            Error Details (Dev Mode)
          </summary>
          <pre className="text-red-600 whitespace-pre-wrap">
            {error.stack || error.message || JSON.stringify(error, null, 2)}
          </pre>
        </details>
      )}

      {/* Retry Button */}
      {showRetry && onRetry && (
        <button
          onClick={onRetry}
          disabled={isRetrying}
          className="bg-pumpkin-500 hover:bg-pumpkin-600 disabled:bg-pumpkin-300 text-white font-medium py-2 px-6 rounded-lg transition-colors flex items-center space-x-2"
        >
          <RefreshCw className={`w-4 h-4 ${isRetrying ? 'animate-spin' : ''}`} />
          <span>{isRetrying ? 'Mencoba...' : config.actionText}</span>
        </button>
      )}

      {/* Help Text */}
      <p className="text-xs text-bice_blue-300 mt-4">
        Jika masalah berlanjut, periksa koneksi internet atau hubungi admin.
      </p>
    </div>
  );
};

export default ErrorState;