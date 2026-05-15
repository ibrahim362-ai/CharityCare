const { Pool } = require('pg');
require('dotenv').config();

// Use the first DATABASE_URL (the correct PostgreSQL one)
const connectionString = "postgresql://postgres:postgres123@localhost:5432/charitycare?schema=public";

const pool = new Pool({
  connectionString: connectionString
});

async function countUsers() {
  try {
    // Get total count
    const countResult = await pool.query('SELECT COUNT(*) as total FROM users');
    const totalUsers = parseInt(countResult.rows[0].total);
    
    // Get users by role
    const roleResult = await pool.query(`
      SELECT role, COUNT(*) as count 
      FROM users 
      GROUP BY role 
      ORDER BY role
    `);
    
    // Get all users
    const usersResult = await pool.query(`
      SELECT id, name, email, role, status, created_at 
      FROM users 
      ORDER BY created_at ASC
    `);

    console.log('\n=== USERS IN DATABASE ===\n');
    console.log(`Total Users: ${totalUsers}\n`);
    
    console.log('Users by Role:');
    roleResult.rows.forEach(row => {
      console.log(`  ${row.role}: ${row.count}`);
    });
    
    console.log('\n--- User Details ---\n');
    
    usersResult.rows.forEach((user, index) => {
      console.log(`${index + 1}. ${user.name}`);
      console.log(`   Email: ${user.email}`);
      console.log(`   Role: ${user.role}`);
      console.log(`   Status: ${user.status}`);
      console.log(`   Created: ${new Date(user.created_at).toLocaleDateString()}`);
      console.log('');
    });

    await pool.end();
  } catch (error) {
    console.error('Error:', error.message);
    await pool.end();
    process.exit(1);
  }
}

countUsers();
