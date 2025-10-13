/**
 * Manual script untuk mengelola users di Firebase
 * Buka browser console dan jalankan fungsi ini
 */
import firebaseService from './database';

// ===========================================
// ADMIN USER MANAGEMENT
// ===========================================

/**
 * Tambah atau update admin user
 * Usage: addAdmin('username', 'password', 'Full Name', 'Organization Name')
 */
export const addAdmin = async (username, password, name, organization = 'Dinas Kesehatan') => {
  try {
    await firebaseService.setAdminUser(username, {
      password,
      name,
      organization
    });
    console.log(`✅ Admin user '${username}' created/updated successfully`);
    return true;
  } catch (error) {
    console.error('❌ Error creating admin:', error);
    return false;
  }
};

/**
 * Get admin user info
 * Usage: getAdmin('admin')
 */
export const getAdmin = async (username) => {
  try {
    const user = await firebaseService.getAdminUser(username);
    if (user) {
      console.log('👤 Admin User:', {
        username: user.username,
        name: user.name,
        organization: user.organization,
        role: user.role
      });
      return user;
    } else {
      console.log(`❌ Admin user '${username}' not found`);
      return null;
    }
  } catch (error) {
    console.error('❌ Error getting admin:', error);
    return null;
  }
};

// ===========================================
// PUBLIC USER (DEVICE OWNER) MANAGEMENT
// ===========================================

/**
 * Tambah atau update public user (device owner)
 * Usage: addPublicUser('MOSQ-004', 'password', 'Owner Name', 'Address', 'Phone')
 */
export const addPublicUser = async (deviceId, password, owner, address, phone = null) => {
  try {
    await firebaseService.setPublicUser(deviceId, {
      password,
      owner,
      address,
      phone
    });
    console.log(`✅ Public user '${deviceId}' created/updated successfully`);
    return true;
  } catch (error) {
    console.error('❌ Error creating public user:', error);
    return false;
  }
};

/**
 * Get public user info
 * Usage: getPublicUser('MOSQ-001')
 */
export const getPublicUser = async (deviceId) => {
  try {
    const user = await firebaseService.getPublicUser(deviceId);
    if (user) {
      console.log('👤 Public User:', {
        deviceId: user.deviceId,
        owner: user.owner,
        address: user.address,
        phone: user.phone,
        role: user.role
      });
      return user;
    } else {
      console.log(`❌ Public user '${deviceId}' not found`);
      return null;
    }
  } catch (error) {
    console.error('❌ Error getting public user:', error);
    return null;
  }
};

// ===========================================
// QUICK EXAMPLES
// ===========================================

/**
 * Contoh penggunaan lengkap
 */
export const examples = () => {
  console.log(`
📚 CONTOH PENGGUNAAN USER MANAGEMENT:

1. Tambah Admin Baru:
   import { addAdmin } from './firebase/userManagement';
   addAdmin('admin2', 'password123', 'Admin Kedua', 'Dinas Kesehatan Bandung');

2. Tambah Public User (Pemilik Device):
   import { addPublicUser } from './firebase/userManagement';
   addPublicUser('MOSQ-004', 'device004', 'John Doe', 'Jl. Example No. 99', '08123456789');

3. Lihat Data Admin:
   import { getAdmin } from './firebase/userManagement';
   getAdmin('admin');

4. Lihat Data Public User:
   import { getPublicUser } from './firebase/userManagement';
   getPublicUser('MOSQ-001');

5. Update Password Admin (gunakan addAdmin dengan data yang sama):
   addAdmin('admin', 'newpassword', 'Administrator', 'Dinas Kesehatan');

6. Update Data Public User:
   addPublicUser('MOSQ-001', 'device001', 'Budi Santoso Updated', 'Alamat Baru', '08999999999');
  `);
};

// Export all functions as window object untuk akses di console
if (typeof window !== 'undefined') {
  window.userManagement = {
    addAdmin,
    getAdmin,
    addPublicUser,
    getPublicUser,
    examples
  };
  
  console.log(`
🔧 USER MANAGEMENT TOOLS LOADED!
   
Type in console:
  userManagement.examples()     - Show usage examples
  userManagement.addAdmin()     - Add/update admin user  
  userManagement.addPublicUser() - Add/update public user
  userManagement.getAdmin()     - Get admin info
  userManagement.getPublicUser() - Get public user info
  `);
}
