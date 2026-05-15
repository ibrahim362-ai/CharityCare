const { Pool } = require('pg');
const bcrypt = require('bcrypt');
require('dotenv').config();

// Use the PostgreSQL connection string
const connectionString = "postgresql://postgres:postgres123@localhost:5432/charitycare?schema=public";

const pool = new Pool({
  connectionString: connectionString
});

async function updateAdminCredentials() {
  console.log('🔄 Updating Admin Credentials...\n');

  try {
    // New admin credentials
    const newEmail = 'ibrahimkamil362@gmail.com';
    const newPassword = '123123';
    const oldEmail = 'admin@charitycare.com';

    // Hash new password
    console.log('🔐 Hashing new password...');
    const password_hash = await bcrypt.hash(newPassword, 10);

    // Check if old admin exists
    const existingUser = await pool.query(
      'SELECT * FROM users WHERE email = $1',
      [oldEmail]
    );

    if (existingUser.rows.length === 0) {
      console.log('⚠️  Old admin user not found. Creating new admin...\n');
      
      // Create new admin
      const result = await pool.query(
        `INSERT INTO users (
          name, email, password_hash, role, phone, 
          status, is_verified, created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW())
        RETURNING id, name, email, role, status`,
        [
          'Ibrahim Kamil',
          newEmail,
          password_hash,
          'admin',
          '+251911234567',
          'active',
          true
        ]
      );

      const user = result.rows[0];
      console.log('✅ New admin user created!');
      console.log(`   ID: ${user.id}`);
      console.log(`   Name: ${user.name}`);
      console.log(`   Email: ${user.email}`);
      console.log(`   Role: ${user.role}`);
    } else {
      // Update existing admin
      console.log('💾 Updating admin credentials in database...');
      const result = await pool.query(
        `UPDATE users 
         SET email = $1, 
             password_hash = $2,
             name = $3,
             updated_at = NOW()
         WHERE email = $4
         RETURNING id, name, email, role, status`,
        [newEmail, password_hash, 'Ibrahim Kamil', oldEmail]
      );

      const user = result.rows[0];
      console.log('✅ Admin credentials updated!');
      console.log(`   ID: ${user.id}`);
      console.log(`   Name: ${user.name}`);
      console.log(`   Email: ${user.email}`);
      console.log(`   Role: ${user.role}`);
    }

    console.log('\n' + '='.repeat(60));
    console.log('✅ ADMIN CREDENTIALS UPDATED SUCCESSFULLY!');
    console.log('='.repeat(60));
    console.log('\n🔑 New Login Credentials:');
    console.log(`   Email: ${newEmail}`);
    console.log(`   Password: ${newPassword}`);
    console.log('\n📍 Login URL:');
    console.log('   http://localhost:5173/login');
    console.log('\n💡 Use these new credentials to login.\n');

    await pool.end();

  } catch (error) {
    console.error('\n❌ Error updating admin credentials:', error);
    console.error('\nDetails:', error.message);
    await pool.end();
    process.exit(1);
  }
}

// Run the script
updateAdminCredentials()
  .then(() => {
    console.log('✅ Script completed successfully!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Script failed:', error);
    process.exit(1);
  });
