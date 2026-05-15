const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: "postgresql://postgres:postgres123@localhost:5432/charitycare?schema=public"
});

async function createDailyReportsTable() {
  try {
    console.log('Creating daily_reports table...\n');

    await pool.query(`
      CREATE TABLE IF NOT EXISTS daily_reports (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        child_id UUID NOT NULL REFERENCES children(id) ON DELETE CASCADE,
        report_date DATE NOT NULL,
        food TEXT,
        health TEXT,
        activities TEXT,
        mood VARCHAR(20) DEFAULT 'happy' CHECK (mood IN ('happy', 'neutral', 'sad')),
        note TEXT,
        created_by UUID REFERENCES users(id) ON DELETE SET NULL,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW(),
        UNIQUE(child_id, report_date)
      );
    `);

    console.log('✅ daily_reports table created successfully');

    // Create indexes
    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_daily_reports_child ON daily_reports(child_id);
      CREATE INDEX IF NOT EXISTS idx_daily_reports_date ON daily_reports(report_date);
      CREATE INDEX IF NOT EXISTS idx_daily_reports_mood ON daily_reports(mood);
    `);

    console.log('✅ Indexes created successfully');

    // Insert sample data
    console.log('\nInserting sample data...');

    // Get a child and user for sample data
    const childResult = await pool.query('SELECT id FROM children LIMIT 1');
    const userResult = await pool.query('SELECT id FROM users WHERE role IN (\'admin\', \'staff\') LIMIT 1');

    if (childResult.rows.length > 0 && userResult.rows.length > 0) {
      const childId = childResult.rows[0].id;
      const userId = userResult.rows[0].id;
      const today = new Date().toISOString().split('T')[0];

      await pool.query(`
        INSERT INTO daily_reports (child_id, report_date, food, health, activities, mood, note, created_by)
        VALUES 
          ($1, $2, 'Breakfast, Lunch, Dinner - full meals', 'Good, no complaints', 'Playing, outdoor play', 'happy', 'Very energetic today', $3),
          ($1, $4, 'Breakfast and Lunch only', 'Slight cold, monitored', 'Indoor games, reading', 'neutral', 'Needs rest, gave vitamin C', $3)
        ON CONFLICT (child_id, report_date) DO NOTHING
      `, [childId, today, userId, new Date(Date.now() - 86400000).toISOString().split('T')[0]]);

      console.log('✅ Sample data inserted');
    } else {
      console.log('⚠️  No children or users found for sample data');
    }

    console.log('\n✅ Daily Reports table setup complete!');
    await pool.end();
  } catch (error) {
    console.error('❌ Error:', error.message);
    await pool.end();
    process.exit(1);
  }
}

createDailyReportsTable();
