/**
 * Firebase Data Cleanup Utility
 * Use this to clean all data from Firebase Realtime Database
 */

import { ref, remove, set } from 'firebase/database';
import { rtdb } from '../firebase/config';

/**
 * Clean all Firebase nodes and reset to default values
 */
export const cleanupAllFirebaseData = async () => {
  try {
    console.log('🧹 Starting Firebase cleanup...');
    
    // 1. Delete all captures
    console.log('  ➜ Deleting captures...');
    await remove(ref(rtdb, 'captures'));
    
    // 2. Reset stats to default (empty state)
    console.log('  ➜ Resetting stats...');
    const defaultStats = {
      total_captures: 0,
      dbd_count: 0,
      non_dbd_count: 0,
      dbd_percentage: 0,
      // Backward compatibility
      aedes_count: 0,
      non_aedes_count: 0,
      aedes_percentage: 0,
      avg_temperature: 0,
      avg_humidity: 0,
      last_updated: Date.now()
    };
    await set(ref(rtdb, 'stats'), defaultStats);
    
    // 3. Delete device_stats (from server uploads)
    console.log('  ➜ Deleting device_stats...');
    await remove(ref(rtdb, 'device_stats'));
    
    // 4. Delete classifications (from server uploads)
    console.log('  ➜ Deleting classifications...');
    await remove(ref(rtdb, 'classifications'));
    
    // 5. Delete server status
    console.log('  ➜ Deleting server status...');
    await remove(ref(rtdb, '_server_status'));
    
    console.log('✅ Firebase cleanup complete!');
    console.log('📊 All data has been reset to default empty state');
    
    return {
      success: true,
      message: 'All Firebase data cleaned successfully'
    };
    
  } catch (error) {
    console.error('❌ Firebase cleanup failed:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

/**
 * Clean only captures and stats (keep server data)
 */
export const cleanupDashboardData = async () => {
  try {
    console.log('🧹 Cleaning dashboard data...');
    
    // Delete captures
    await remove(ref(rtdb, 'captures'));
    
    // Reset stats
    const defaultStats = {
      total_captures: 0,
      dbd_count: 0,
      non_dbd_count: 0,
      dbd_percentage: 0,
      // Backward compatibility
      aedes_count: 0,
      non_aedes_count: 0,
      aedes_percentage: 0,
      avg_temperature: 0,
      avg_humidity: 0,
      last_updated: Date.now()
    };
    await set(ref(rtdb, 'stats'), defaultStats);
    
    console.log('✅ Dashboard data cleaned!');
    return { success: true };
    
  } catch (error) {
    console.error('❌ Cleanup failed:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Clean only server-generated data (classifications, device_stats)
 */
export const cleanupServerData = async () => {
  try {
    console.log('🧹 Cleaning server data...');
    
    await remove(ref(rtdb, 'device_stats'));
    await remove(ref(rtdb, 'classifications'));
    await remove(ref(rtdb, '_server_status'));
    
    console.log('✅ Server data cleaned!');
    return { success: true };
    
  } catch (error) {
    console.error('❌ Cleanup failed:', error);
    return { success: false, error: error.message };
  }
};

// Export for console usage
if (typeof window !== 'undefined') {
  window.cleanupAllFirebaseData = cleanupAllFirebaseData;
  window.cleanupDashboardData = cleanupDashboardData;
  window.cleanupServerData = cleanupServerData;
  
  console.log('🔧 Firebase cleanup utilities loaded!');
  console.log('Usage in browser console:');
  console.log('  window.cleanupAllFirebaseData()    - Clean everything');
  console.log('  window.cleanupDashboardData()      - Clean dashboard data only');
  console.log('  window.cleanupServerData()         - Clean server data only');
}
