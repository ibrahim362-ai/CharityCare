const pool = require('../config/database');

async function listUsers() {
  try {
    const result = await pool.query(
      `SELECT id, name, email, role, status, is_verified, created_at 
       FROM users 
       ORDER BY created_at DESC`
    );

    if (result.rows.length === 0) {
      console.log('No users found in the database.');
      process.exit(0);
    }

    console.log('\n📋 All Users:\n');
    console.log('─'.repeat(100));
    console.log(
      'Name'.padEnd(25) + 
      'Email'.padEnd(30) + 
      'Role'.padEnd(15) + 
      'Status'.padEnd(15) + 
      'Verified'
    );
    console.log('─'.repeat(100));

    result.rows.forEach(user => {
      console.log(
        user.name.padEnd(25) + 
        user.email.padEnd(30) + 
        user.role.padEnd(15) + 
        (user.status || 'N/A').padEnd(15) + 
        (user.is_verified ? '✓' : '✗')
      );
    });

    console.log('─'.repeat(100));
    console.log(`\nTotal users: ${result.rows.length}\n`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Error listing users:', error.message);
    process.exit(1);
  }
}

listUsers();
