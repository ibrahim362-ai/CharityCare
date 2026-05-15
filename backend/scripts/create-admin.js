const { Pool } = require('pg');
const bcrypt = require('bcrypt');
require('dotenv').config();

// Use the PostgreSQL connection string
const connectionString = "postgresql://postgres:postgres123@localhost:5432/charitycare?schema=public";

const pool = new Pool({
  connectionString: connectionString
});

async function createAdmin() {
  console.log('👤 Creating Admin User...\n');

  try {
    // Admin credentials
    const adminData = {
      name: 'Ibrahim Kamil',
      email: 'ibrahimkamil362@gmail.com',
      password: '123123',
      role: 'admin',
      phone: '+251911234567',
      status: 'active',
      is_verified: true
    };

    // Check if admin already exists
    const existingUser = await pool.query(
      'SELECT * FROM users WHERE email = $1',
      [adminData.email]
    );

    if (existingUser.rows.length > 0) {
      console.log('⚠️  Admin user already exists!');
      console.log('\n📧 Email:', adminData.email);
      console.log('🔑 Password: 123123');
      console.log('\n✅ You can login with these credentials.\n');
      await pool.end();
      return;
    }

    // Hash password
    console.log('🔐 Hashing password...');
    const password_hash = await bcrypt.hash(adminData.password, 10);

    // Insert admin user
    console.log('💾 Creating admin user in database...');
    const result = await pool.query(
      `INSERT INTO users (
        name, email, password_hash, role, phone, 
        status, is_verified, created_at, updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW())
      RETURNING id, name, email, role, status`,
      [
        adminData.name,
        adminData.email,
        password_hash,
        adminData.role,
        adminData.phone,
        adminData.status,
        adminData.is_verified
      ]
    );

    const user = result.rows[0];

    console.log('\n' + '='.repeat(60));
    console.log('✅ ADMIN USER CREATED SUCCESSFULLY!');
    console.log('='.repeat(60));
    console.log('\n👤 User Details:');
    console.log(`   ID: ${user.id}`);
    console.log(`   Name: ${user.name}`);
    console.log(`   Email: ${user.email}`);
    console.log(`   Role: ${user.role}`);
    console.log(`   Status: ${user.status}`);
    console.log('\n🔑 Login Credentials:');
    console.log(`   Email: ${adminData.email}`);
    console.log(`   Password: ${adminData.password}`);
    console.log('\n📍 Login URL:');
    console.log('   http://localhost:5173/login');
    console.log('\n💡 Use these credentials to login to the application.\n');

    await pool.end();

  } catch (error) {
    console.error('\n❌ Error creating admin user:', error);
    console.error('\nDetails:', error.message);
    await pool.end();
    process.exit(1);
  }
}

// Run the script
createAdmin()
  .then(() => {
    console.log('✅ Script completed successfully!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Script failed:', error);
    process.exit(1);
  });
