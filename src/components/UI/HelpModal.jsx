import React, { useState, useEffect } from 'react';
import { X, HelpCircle, Map, Plus, Bug, BarChart3, Wifi } from 'lucide-react';

/**
 * HelpModal component - Provides user guidance and feature explanations
 * Includes quick start guide and feature documentation
 */
const HelpModal = ({ isOpen, onClose }) => {
  const [activeSection, setActiveSection] = useState('overview');

  // Prevent background scrolling when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      document.body.style.paddingRight = '0px'; // Prevent content shift
    } else {
      document.body.style.overflow = 'unset';
      document.body.style.paddingRight = '0px';
    }

    // Cleanup on unmount
    return () => {
      document.body.style.overflow = 'unset';
      document.body.style.paddingRight = '0px';
    };
  }, [isOpen]);

  // Handle ESC key to close modal
  useEffect(() => {
    const handleEscKey = (event) => {
      if (event.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscKey);
      return () => {
        document.removeEventListener('keydown', handleEscKey);
      };
    }
  }, [isOpen, onClose]);

  const helpSections = {
    overview: {
      title: 'Selamat Datang di MosQ Dashboard',
      icon: HelpCircle,
      content: (
        <div className="space-y-4">
          <p className="text-bice_blue-400">
            Dashboard MosQ IoT adalah sistem monitoring perangkap nyamuk cerdas yang membantu Anda memantau populasi nyamuk Aedes aegypti secara real-time.
          </p>
          
          <div className="bg-anti_flash_white-700 p-4 rounded-lg">
            <h4 className="font-medium text-polynesian_blue-500 mb-2">Fitur Utama:</h4>
            <ul className="text-sm text-bice_blue-400 space-y-1">
              <li>• Monitoring real-time status perangkat</li>
              <li>• Peta interaktif lokasi perangkap</li>
              <li>• Analisis data tangkapan nyamuk</li>
              <li>• Alert untuk area berisiko tinggi</li>
              <li>• Manajemen perangkat IoT</li>
            </ul>
          </div>
        </div>
      )
    },
    dashboard: {
      title: 'Memahami Dashboard',
      icon: BarChart3,
      content: (
        <div className="space-y-4">
          <div>
            <h4 className="font-medium text-polynesian_blue-500 mb-2">Cards Ringkasan</h4>
            <p className="text-sm text-bice_blue-400 mb-3">
              4 cards di bagian atas menampilkan metrik penting:
            </p>
            <ul className="text-sm text-bice_blue-400 space-y-1 ml-4">
              <li>• <strong>Total Aedes:</strong> Jumlah nyamuk Aedes yang tertangkap</li>
              <li>• <strong>Total Tangkapan:</strong> Semua serangga yang tertangkap</li>
              <li>• <strong>Hari Ini:</strong> Tangkapan hari ini</li>
              <li>• <strong>Perangkat Aktif:</strong> Status konektivitas perangkat</li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-medium text-polynesian_blue-500 mb-2">Data Lingkungan</h4>
            <p className="text-sm text-bice_blue-400">
              Cards suhu dan kelembapan menampilkan kondisi lingkungan rata-rata dari semua perangkat.
            </p>
          </div>
        </div>
      )
    },
    map: {
      title: 'Menggunakan Peta',
      icon: Map,
      content: (
        <div className="space-y-4">
          <div>
            <h4 className="font-medium text-polynesian_blue-500 mb-2">Navigasi Peta</h4>
            <ul className="text-sm text-bice_blue-400 space-y-1">
              <li>• <strong>Klik marker:</strong> Lihat detail perangkat</li>
              <li>• <strong>Drag peta:</strong> Pindahkan tampilan</li>
              <li>• <strong>Scroll:</strong> Zoom in/out</li>
              <li>• <strong>Warna marker:</strong> Orange = Online, Merah = Offline</li>
            </ul>
          </div>
          
          <div className="bg-pumpkin-50 p-3 rounded-lg border border-pumpkin-200">
            <h5 className="font-medium text-pumpkin-700 mb-1">Tips Peta:</h5>
            <p className="text-sm text-pumpkin-600">
              Gunakan daftar perangkat di sebelah kanan untuk navigasi cepat ke lokasi perangkat tertentu.
            </p>
          </div>
        </div>
      )
    },
    devices: {
      title: 'Mengelola Perangkat',
      icon: Plus,
      content: (
        <div className="space-y-4">
          <div>
            <h4 className="font-medium text-polynesian_blue-500 mb-2">Menambah Perangkat Baru</h4>
            <ol className="text-sm text-bice_blue-400 space-y-2">
              <li>1. Klik tombol "Tambah MosQ Trap" di header</li>
              <li>2. Isi Device ID (contoh: MOSQ-001)</li>
              <li>3. Klik "Map" untuk memilih lokasi di peta</li>
              <li>4. Modal akan minimize otomatis - klik lokasi di peta</li>
              <li>5. Maximize modal kembali dan isi deskripsi</li>
              <li>6. Klik "Tambah MosQ Trap" untuk menyimpan</li>
            </ol>
          </div>
          
          <div>
            <h4 className="font-medium text-polynesian_blue-500 mb-2">Status Perangkat</h4>
            <ul className="text-sm text-bice_blue-400 space-y-1">
              <li>• <span className="inline-block w-2 h-2 bg-pumpkin-500 rounded-full mr-2"></span><strong>Online:</strong> Perangkat aktif dan mengirim data</li>
              <li>• <span className="inline-block w-2 h-2 bg-red-500 rounded-full mr-2"></span><strong>Offline:</strong> Perangkat tidak terhubung</li>
            </ul>
          </div>
        </div>
      )
    },
    monitoring: {
      title: 'Monitoring & Alert',
      icon: Bug,
      content: (
        <div className="space-y-4">
          <div>
            <h4 className="font-medium text-polynesian_blue-500 mb-2">Level Prioritas</h4>
            <ul className="text-sm text-bice_blue-400 space-y-2">
              <li>• <span className="text-red-600 font-medium">High (≥70%):</span> Area berisiko tinggi DBD</li>
              <li>• <span className="text-yellow-600 font-medium">Medium (40-69%):</span> Perlu perhatian</li>
              <li>• <span className="text-green-600 font-medium">Low (&lt;40%):</span> Area aman</li>
            </ul>
          </div>
          
          <div className="bg-red-50 p-3 rounded-lg border border-red-200">
            <h5 className="font-medium text-red-700 mb-1">⚠️ Alert Tinggi:</h5>
            <p className="text-sm text-red-600">
              Perangkat dengan prioritas tinggi akan menampilkan badge peringatan dan memerlukan tindakan segera.
            </p>
          </div>
        </div>
      )
    },
    connection: {
      title: 'Status Koneksi',
      icon: Wifi,
      content: (
        <div className="space-y-4">
          <div>
            <h4 className="font-medium text-polynesian_blue-500 mb-2">Indikator Koneksi</h4>
            <ul className="text-sm text-bice_blue-400 space-y-2">
              <li>• <span className="text-green-600 font-medium">Connected:</span> WebSocket aktif, data real-time</li>
              <li>• <span className="text-yellow-600 font-medium">Polling:</span> Mode fallback, update 30 detik</li>
              <li>• <span className="text-red-600 font-medium">Error:</span> Tidak dapat terhubung ke server</li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-medium text-polynesian_blue-500 mb-2">Troubleshooting</h4>
            <ul className="text-sm text-bice_blue-400 space-y-1">
              <li>• Periksa koneksi internet</li>
              <li>• Refresh halaman dengan Ctrl+F5</li>
              <li>• Klik tombol refresh di header</li>
              <li>• Hubungi admin jika masalah berlanjut</li>
            </ul>
          </div>
        </div>
      )
    }
  };

  if (!isOpen) return null;

  const currentSection = helpSections[activeSection];

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
        style={{ zIndex: 10000 }}
        onClick={onClose}
      />

      {/* Modal */}
      <div 
        className="fixed inset-0 flex items-center justify-center p-4"
        style={{ zIndex: 10001 }}
      >
        <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] flex overflow-hidden relative">
          {/* Sidebar */}
          <div className="w-64 bg-anti_flash_white-600 border-r border-anti_flash_white-400">
            <div className="p-4 border-b border-anti_flash_white-400">
              <h2 className="text-lg font-semibold text-polynesian_blue-500">Bantuan & Panduan</h2>
            </div>
            
            <nav className="p-2">
              {Object.entries(helpSections).map(([key, section]) => {
                const IconComponent = section.icon;
                return (
                  <button
                    key={key}
                    onClick={() => setActiveSection(key)}
                    className={`w-full text-left p-3 rounded-lg transition-colors flex items-center space-x-3 ${
                      activeSection === key 
                        ? 'bg-pumpkin-100 text-pumpkin-700 border border-pumpkin-200' 
                        : 'text-bice_blue-400 hover:bg-anti_flash_white-700'
                    }`}
                  >
                    <IconComponent className="w-4 h-4 flex-shrink-0" />
                    <span className="text-sm font-medium">{section.title}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Content */}
          <div className="flex-1 flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-anti_flash_white-300">
              <div className="flex items-center space-x-3">
                <currentSection.icon className="w-6 h-6 text-pumpkin-500" />
                <h3 className="text-xl font-semibold text-polynesian_blue-500">
                  {currentSection.title}
                </h3>
              </div>
              <button
                onClick={onClose}
                className="p-2 text-bice_blue-400 hover:text-polynesian_blue-500 hover:bg-anti_flash_white-700 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content Body */}
            <div className="flex-1 p-6 overflow-y-auto">
              {currentSection.content}
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-anti_flash_white-300 bg-anti_flash_white-700">
              <p className="text-xs text-bice_blue-400 text-center">
                Butuh bantuan lebih lanjut? Hubungi tim support atau baca dokumentasi lengkap.
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default HelpModal;