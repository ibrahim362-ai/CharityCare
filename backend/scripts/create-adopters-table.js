const { Pool } = require('pg');
const pool = new Pool({ connectionString: 'postgresql://postgres:postgres123@localhost:5432/charitycare?schema=public' });

async function run() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS adopters (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        full_name VARCHAR(255) NOT NULL,
        username VARCHAR(100),
        email VARCHAR(255),
        phone VARCHAR(50),
        marital_status VARCHAR(30) DEFAULT 'single',
        background_check VARCHAR(30) DEFAULT 'not_started',
        documents_status VARCHAR(30) DEFAULT 'pending',
        adoptions_count INTEGER DEFAULT 0,
        status VARCHAR(30) DEFAULT 'pending',
        notes TEXT,
        registered_at DATE DEFAULT CURRENT_DATE,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_adopters_status ON adopters(status);
    `);
    console.log('✅ adopters table created');

    // Sample data
    await pool.query(`
      INSERT INTO adopters (full_name, username, email, phone, marital_status, background_check, documents_status, adoptions_count, status, registered_at)
      VALUES
        ('Hassan & Fatima Nour', 'hassan.nour', 'hassan@example.com', '+251911000001', 'married', 'passed', 'verified', 1, 'approved', '2025-06-09'),
        ('Amina Bekele', 'amina.bekele', 'amina@example.com', '+251911000002', 'single', 'in_progress', 'pending', 1, 'pending', '2025-11-19'),
        ('Dawit & Sara Tesfaye', 'dawit.tesfaye', 'dawit@example.com', '+251911000003', 'married', 'passed', 'verified', 1, 'completed', '2024-03-04'),
        ('Kebede Alemu', 'kebede.alemu', 'kebede@example.com', '+251911000004', 'divorced', 'not_started', 'pending', 1, 'pending', '2026-01-14')
      ON CONFLICT DO NOTHING;
    `);
    console.log('✅ Sample data inserted');
    await pool.end();
  } catch(e) { console.error('❌', e.message); await pool.end(); process.exit(1); }
}
run();
