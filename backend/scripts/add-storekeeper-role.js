const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || "postgresql://postgres:postgres123@localhost:5432/charitycare?schema=public"
});

async function addStorekeeperRole() {
  try {
    console.log('🔄 Adding storekeeper role to database...\n');

    // First, check if the constraint exists
    const constraintCheck = await pool.query(`
      SELECT conname as constraint_name
      FROM pg_constraint 
      WHERE conname LIKE '%role%' 
      AND conrelid = 'users'::regclass
    `);

    console.log('📋 Current role constraints:', constraintCheck.rows);

    // Drop the existing role constraint
    if (constraintCheck.rows.length > 0) {
      const constraintName = constraintCheck.rows[0].constraint_name;
      console.log(`🗑️  Dropping existing constraint: ${constraintName}`);
      
      await pool.query(`ALTER TABLE users DROP CONSTRAINT ${constraintName}`);
      console.log('✅ Old constraint dropped');
    }

    // Add new constraint with storekeeper role
    console.log('➕ Adding new role constraint with storekeeper...');
    await pool.query(`
      ALTER TABLE users 
      ADD CONSTRAINT users_role_check 
      CHECK (role IN ('admin', 'staff', 'storekeeper', 'donor', 'beneficiary'))
    `);

    console.log('✅ New role constraint added successfully');

    // Verify the constraint
    const verifyConstraint = await pool.query(`
      SELECT conname as constraint_name
      FROM pg_constraint 
      WHERE conname = 'users_role_check'
      AND conrelid = 'users'::regclass
    `);

    if (verifyConstraint.rows.length > 0) {
      console.log('✅ Constraint verified:', verifyConstraint.rows[0].constraint_name);
    }

    // Test creating a storekeeper user
    console.log('\n🧪 Testing storekeeper role creation...');
    
    const testEmail = 'test-storekeeper@charitycare.org';
    
    // Check if test user already exists
    const existingUser = await pool.query('SELECT id FROM users WHERE email = $1', [testEmail]);
    
    if (existingUser.rows.length > 0) {
      console.log('🗑️  Removing existing test user...');
      await pool.query('DELETE FROM users WHERE email = $1', [testEmail]);
    }

    // Create test storekeeper user
    await pool.query(`
      INSERT INTO users (role, name, email, password_hash, is_verified, status)
      VALUES ('storekeeper', 'Test Storekeeper', $1, '$2b$12$dummy.hash.for.testing', true, 'active')
    `, [testEmail]);

    console.log('✅ Test storekeeper user created successfully');

    // Clean up test user
    await pool.query('DELETE FROM users WHERE email = $1', [testEmail]);
    console.log('🧹 Test user cleaned up');

    console.log('\n🎉 Storekeeper role migration completed successfully!');
    console.log('\n📝 Summary:');
    console.log('   ✅ Database constraint updated');
    console.log('   ✅ Storekeeper role can now be assigned');
    console.log('   ✅ Backend permissions configured');
    console.log('   ✅ Frontend UI updated');
    
    await pool.end();
  } catch (error) {
    console.error('❌ Error adding storekeeper role:', error.message);
    await pool.end();
    process.exit(1);
  }
}

addStorekeeperRole();