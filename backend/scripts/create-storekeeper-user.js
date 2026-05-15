const { Pool } = require('pg');
const bcrypt = require('bcrypt');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || "postgresql://postgres:postgres123@localhost:5432/charitycare?schema=public"
});

async function createStorekeeperUser() {
  try {
    console.log('👤 Creating storekeeper user...\n');

    const email = 'storekeeper@charitycare.org';
    const password = 'Storekeeper@123';
    const name = 'Store Keeper';

    // Check if user already exists
    const existingUser = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    
    if (existingUser.rows.length > 0) {
      console.log('⚠️  User already exists, updating role...');
      await pool.query('UPDATE users SET role = $1 WHERE email = $2', ['storekeeper', email]);
      console.log('✅ User role updated to storekeeper');
    } else {
      // Hash password
      const hashedPassword = await bcrypt.hash(password, 12);

      // Create storekeeper user
      const result = await pool.query(`
        INSERT INTO users (role, name, email, password_hash, is_verified, status, created_at, updated_at)
        VALUES ('storekeeper', $1, $2, $3, true, 'active', NOW(), NOW())
        RETURNING id, name, email, role, status
      `, [name, email, hashedPassword]);

      console.log('✅ Storekeeper user created successfully:');
      console.log('   📧 Email:', result.rows[0].email);
      console.log('   👤 Name:', result.rows[0].name);
      console.log('   🔑 Role:', result.rows[0].role);
      console.log('   📊 Status:', result.rows[0].status);
      console.log('   🔐 Password:', password);
    }

    // Verify role permissions
    console.log('\n🔍 Verifying role permissions...');
    const roleCheck = await pool.query('SELECT role FROM users WHERE email = $1', [email]);
    
    if (roleCheck.rows[0].role === 'storekeeper') {
      console.log('✅ Role verification successful');
    } else {
      console.log('❌ Role verification failed');
    }

    console.log('\n🎉 Storekeeper user setup completed!');
    console.log('\n📝 Login Credentials:');
    console.log('   📧 Email: storekeeper@charitycare.org');
    console.log('   🔐 Password: Storekeeper@123');
    console.log('\n🔑 Permissions:');
    console.log('   ✅ Inventory management (create, update, transactions)');
    console.log('   ✅ Stock transfers between tiers');
    console.log('   ✅ Consumption tracking');
    console.log('   ✅ Analytics and reports access');
    console.log('   ✅ Daily reports export');

    await pool.end();
  } catch (error) {
    console.error('❌ Error creating storekeeper user:', error.message);
    await pool.end();
    process.exit(1);
  }
}

createStorekeeperUser();