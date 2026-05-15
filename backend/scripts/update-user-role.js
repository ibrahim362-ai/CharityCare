const pool = require('../config/database');

async function updateUserRole() {
  try {
    // Get user email from command line argument or use default
    const email = process.argv[2];
    const role = process.argv[3] || 'admin';

    if (!email) {
      console.log('Usage: node scripts/update-user-role.js <email> [role]');
      console.log('Example: node scripts/update-user-role.js user@example.com admin');
      console.log('Available roles: admin, staff, storekeeper, donor, beneficiary');
      process.exit(1);
    }

    // Check if user exists
    const userCheck = await pool.query(
      'SELECT id, email, role, name FROM users WHERE email = $1',
      [email]
    );

    if (userCheck.rows.length === 0) {
      console.log(`❌ User with email "${email}" not found`);
      process.exit(1);
    }

    const user = userCheck.rows[0];
    console.log(`\n📋 Current user details:`);
    console.log(`   Name: ${user.name}`);
    console.log(`   Email: ${user.email}`);
    console.log(`   Current Role: ${user.role}`);

    // Update user role
    const result = await pool.query(
      'UPDATE users SET role = $1, updated_at = NOW() WHERE email = $2 RETURNING *',
      [role, email]
    );

    console.log(`\n✅ User role updated successfully!`);
    console.log(`   New Role: ${result.rows[0].role}`);
    console.log(`\n💡 Please log out and log back in for changes to take effect.`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Error updating user role:', error.message);
    process.exit(1);
  }
}

updateUserRole();
