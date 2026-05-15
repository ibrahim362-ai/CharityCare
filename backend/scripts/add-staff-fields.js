const { Pool } = require('pg');
const pool = new Pool({ connectionString: 'postgresql://postgres:postgres123@localhost:5432/charitycare?schema=public' });

async function addStaffFields() {
  try {
    console.log('Adding staff fields to users table...');

    await pool.query(`
      ALTER TABLE users 
      ADD COLUMN IF NOT EXISTS staff_role VARCHAR(50),
      ADD COLUMN IF NOT EXISTS employed_date DATE,
      ADD COLUMN IF NOT EXISTS username VARCHAR(100) UNIQUE
    `);

    console.log('✅ Fields added');

    // Set username from email for existing users
    await pool.query(`
      UPDATE users SET username = LOWER(SPLIT_PART(email, '@', 1))
      WHERE username IS NULL
    `);

    console.log('✅ Usernames set from emails');

    // Insert sample staff members
    const bcrypt = require('bcrypt');
    const hash = await bcrypt.hash('staff123', 12);

    const staffMembers = [
      { name: 'Sara Ali', email: 'sara@charity.org', username: 'sara.ali', phone: '+1234567890', staff_role: 'caregiver', employed_date: '2021-12-31' },
      { name: 'Mona Khalid', email: 'mona@charity.org', username: 'mona.khalid', phone: '+1234567891', staff_role: 'caregiver', employed_date: '2022-03-14' },
      { name: 'Layla Ahmed', email: 'layla@charity.org', username: 'layla.ahmed', phone: '+1234567892', staff_role: 'nurse', employed_date: '2021-05-31' },
      { name: 'Karim Hassan', email: 'karim@charity.org', username: 'karim.hassan', phone: '+1234567893', staff_role: 'teacher', employed_date: '2022-08-31' },
      { name: 'Tariq Nasser', email: 'tariq@charity.org', username: 'tariq.nasser', phone: '+1234567895', staff_role: 'cook', employed_date: '2023-01-31', status: 'blocked' },
    ];

    for (const s of staffMembers) {
      await pool.query(`
        INSERT INTO users (name, email, username, phone, password_hash, role, staff_role, employed_date, status, is_verified, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, 'staff', $6, $7, $8, true, NOW(), NOW())
        ON CONFLICT (email) DO UPDATE SET
          username = EXCLUDED.username,
          phone = EXCLUDED.phone,
          staff_role = EXCLUDED.staff_role,
          employed_date = EXCLUDED.employed_date
      `, [s.name, s.email, s.username, s.phone, hash, s.staff_role, s.employed_date, s.status || 'active']);
    }

    console.log('✅ Sample staff members inserted');
    console.log('\n✅ Done!');
    await pool.end();
  } catch (err) {
    console.error('❌ Error:', err.message);
    await pool.end();
    process.exit(1);
  }
}

addStaffFields();
