/**
 * Script untuk initialize user data ke Firebase
 * Run sekali untuk setup user demo
 */
import firebaseService from './database';

export const initializeDemoUsers = async () => {
  try {
    console.log('🔄 Initializing demo users...');

    // Admin users
    await firebaseService.setAdminUser('admin', {
      password: 'admin123',
      name: 'Administrator',
      organization: 'Dinas Kesehatan Kota Bandung'
    });

    await firebaseService.setAdminUser('user', {
      password: 'user123',
      name: 'User Staff',
      organization: 'Dinas Kesehatan'
    });

    console.log('✅ Admin users created');

    // Public users (device owners)
    await firebaseService.setPublicUser('MOSQ-001', {
      password: 'device001',
      owner: 'Budi Santoso',
      address: 'Jl. Merdeka No. 123, Bandung',
      phone: '081234567890'
    });

    await firebaseService.setPublicUser('MOSQ-002', {
      password: 'device002',
      owner: 'Siti Nurhaliza',
      address: 'Jl. Sudirman No. 45, Bandung',
      phone: '081234567891'
    });

    await firebaseService.setPublicUser('MOSQ-003', {
      password: 'device003',
      owner: 'Ahmad Rizki',
      address: 'Jl. Gatot Subroto No. 67, Bandung',
      phone: '081234567892'
    });

    console.log('✅ Public users created');
    console.log('🎉 Demo users initialization complete!');
    
    return true;
  } catch (error) {
    console.error('❌ Error initializing users:', error);
    return false;
  }
};

// Function to check if users exist
export const checkUsersExist = async () => {
  try {
    const admin = await firebaseService.getAdminUser('admin');
    const device = await firebaseService.getPublicUser('MOSQ-001');
    
    return !!(admin && device);
  } catch (error) {
    console.error('Error checking users:', error);
    return false;
  }
};
