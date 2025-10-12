import { useMemo } from 'react';
import { useAuth } from '../context/AuthContext';

/**
 * Custom hook untuk manage user permissions berdasarkan role
 * @returns {Object} Object dengan permissions dan helper functions
 */
const useUserPermissions = (devices = []) => {
  const { user, isAdmin, isPublic } = useAuth();

  const permissions = useMemo(() => {
    if (!user) {
      return {
        canViewAllDevices: false,
        canAddDevice: false,
        canEditDevice: false,
        canDeleteDevice: false,
        canViewStats: false,
        canExportData: false,
      };
    }

    if (isAdmin) {
      // Admin memiliki semua akses
      return {
        canViewAllDevices: true,
        canAddDevice: true,
        canEditDevice: true,
        canDeleteDevice: true,
        canViewStats: true,
        canExportData: true,
      };
    }

    if (isPublic) {
      // Public user hanya bisa add 1 device (device mereka sendiri)
      const userDevices = devices.filter(d => d.id === user.deviceId);
      const hasDevice = userDevices.length > 0;

      return {
        canViewAllDevices: true, // Bisa lihat semua device di peta
        canAddDevice: !hasDevice, // Hanya bisa add jika belum punya device
        canEditDevice: false, // Tidak bisa edit device
        canDeleteDevice: false, // Tidak bisa delete device
        canViewStats: true, // Bisa lihat stats global
        canExportData: false, // Tidak bisa export data
      };
    }

    return {
      canViewAllDevices: false,
      canAddDevice: false,
      canEditDevice: false,
      canDeleteDevice: false,
      canViewStats: false,
      canExportData: false,
    };
  }, [user, isAdmin, isPublic, devices]);

  /**
   * Check apakah device milik user
   */
  const isOwner = (deviceId) => {
    if (!user || !isPublic) return false;
    return user.deviceId === deviceId;
  };

  /**
   * Filter devices untuk public user
   * Public user bisa lihat semua device tapi highlight milik mereka
   */
  const getVisibleDevices = () => {
    if (isAdmin) {
      return devices; // Admin lihat semua
    }

    if (isPublic) {
      return devices; // Public juga lihat semua tapi ada indicator ownership
    }

    return [];
  };

  /**
   * Get user's own devices
   */
  const getOwnDevices = () => {
    if (!user) return [];
    if (isAdmin) return devices; // Admin owns all
    if (isPublic) return devices.filter(d => d.id === user.deviceId);
    return [];
  };

  /**
   * Check apakah user bisa add device lagi
   */
  const canAddMoreDevices = () => {
    if (isAdmin) return true;
    if (isPublic) {
      const ownDevices = getOwnDevices();
      return ownDevices.length === 0;
    }
    return false;
  };

  /**
   * Get message kenapa tidak bisa add device
   */
  const getAddDeviceBlockMessage = () => {
    if (!isPublic) return null;
    const ownDevices = getOwnDevices();
    if (ownDevices.length > 0) {
      return 'Anda sudah mendaftarkan 1 alat MosQ. Akun masyarakat hanya dapat mendaftarkan 1 alat.';
    }
    return null;
  };

  return {
    ...permissions,
    isOwner,
    getVisibleDevices,
    getOwnDevices,
    canAddMoreDevices,
    getAddDeviceBlockMessage,
    userRole: user?.role,
    userId: user?.username,
    userDeviceId: user?.deviceId,
  };
};

export default useUserPermissions;
