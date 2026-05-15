const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: "postgresql://postgres:postgres123@localhost:5432/charitycare?schema=public"
});

async function createAttendanceTable() {
  try {
    console.log('Creating attendance table...\n');

    await pool.query(`
      CREATE TABLE IF NOT EXISTS attendance (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        staff_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        attendance_date DATE NOT NULL,
        check_in TIMESTAMP,
        check_out TIMESTAMP,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW(),
        UNIQUE(staff_id, attendance_date)
      );
    `);

    console.log('✅ attendance table created successfully');

    // Create indexes
    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_attendance_staff ON attendance(staff_id);
      CREATE INDEX IF NOT EXISTS idx_attendance_date ON attendance(attendance_date);
      CREATE INDEX IF NOT EXISTS idx_attendance_staff_date ON attendance(staff_id, attendance_date);
    `);

    console.log('✅ Indexes created successfully');

    // Insert sample data
    console.log('\nInserting sample data...');

    // Get staff users for sample data
    const staffResult = await pool.query(`
      SELECT id, name FROM users 
      WHERE role IN ('admin', 'staff') 
      ORDER BY name 
      LIMIT 3
    `);

    if (staffResult.rows.length > 0) {
      const today = new Date().toISOString().split('T')[0];
      const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

      for (const staff of staffResult.rows) {
        // Today's attendance (some checked in, some not)
        if (Math.random() > 0.3) { // 70% chance of being present today
          const checkInTime = new Date();
          checkInTime.setHours(8 + Math.floor(Math.random() * 2), Math.floor(Math.random() * 60));
          
          let checkOutTime = null;
          if (Math.random() > 0.4) { // 60% chance of being checked out
            checkOutTime = new Date(checkInTime);
            checkOutTime.setHours(checkInTime.getHours() + 8 + Math.floor(Math.random() * 2));
          }

          await pool.query(`
            INSERT INTO attendance (staff_id, attendance_date, check_in, check_out)
            VALUES ($1, $2, $3, $4)
            ON CONFLICT (staff_id, attendance_date) DO NOTHING
          `, [staff.id, today, checkInTime.toISOString(), checkOutTime?.toISOString()]);
        }

        // Yesterday's attendance (completed)
        if (Math.random() > 0.2) { // 80% chance of being present yesterday
          const checkInTime = new Date(yesterday + 'T08:30:00');
          const checkOutTime = new Date(yesterday + 'T17:00:00');

          await pool.query(`
            INSERT INTO attendance (staff_id, attendance_date, check_in, check_out)
            VALUES ($1, $2, $3, $4)
            ON CONFLICT (staff_id, attendance_date) DO NOTHING
          `, [staff.id, yesterday, checkInTime.toISOString(), checkOutTime.toISOString()]);
        }
      }

      console.log('✅ Sample data inserted');
    } else {
      console.log('⚠️  No staff users found for sample data');
    }

    console.log('\n✅ Attendance table setup complete!');
    await pool.end();
  } catch (error) {
    console.error('❌ Error:', error.message);
    await pool.end();
    process.exit(1);
  }
}

createAttendanceTable();