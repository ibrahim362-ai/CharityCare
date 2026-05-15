const pool = require('../config/database');
const bcrypt = require('bcrypt');

const updateAdmin = async () => {
  const client = await pool.connect();
  
  try {
    // New credentials
    const newEmail = 'ibrahimkamil362@gmail.com';
    const newPassword = '123123';
    
    // Hash password
    const passwordHash = await bcrypt.hash(newPassword, 12);
    
    // Update admin user
    const result = await client.query(
      `UPDATE users 
       SET email = $1, password_hash = $2, updated_at = NOW()
       WHERE role = 'admin' AND email = 'admin@charitycare.org'
       RETURNING id, name, email, role`,
      [newEmail, passwordHash]
    );
    
    if (result.rows.length > 0) {
      console.log('✅ Admin credentials updated successfully!');
      console.log('📧 Email:', newEmail);
      console.log('🔑 Password: 123123');
      console.log('👤 User:', result.rows[0]);
    } else {
      console.log('❌ Admin user not found');
    }
    
  } catch (error) {
    console.error('❌ Update failed:', error);
    throw error;
  } finally {
    client.release();
    process.exit(0);
  }
};

// Run update
updateAdmin();
