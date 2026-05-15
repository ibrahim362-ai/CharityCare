const { Client } = require('pg');
require('dotenv').config();

async function createSponsorshipsTable() {
  const client = new Client({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT) || 5432,
    database: process.env.DB_NAME || 'charitycare',
    user: process.env.DB_USER || 'postgres',
    password: String(process.env.DB_PASSWORD).trim() || 'postgres123',
  });
  
  try {
    console.log('🔄 Connecting to database...');
    await client.connect();
    console.log('✅ Connected to database');
    
    await client.query('BEGIN');

    // Create sponsorships table
    console.log('🔄 Creating sponsorships table...');
    await client.query(`
      CREATE TABLE IF NOT EXISTS sponsorships (
        id SERIAL PRIMARY KEY,
        child_id INTEGER NOT NULL REFERENCES children(id) ON DELETE CASCADE,
        sponsor_name VARCHAR(255) NOT NULL,
        sponsor_email VARCHAR(255) NOT NULL,
        sponsor_contact VARCHAR(50),
        sponsor_type VARCHAR(50) DEFAULT 'individual',
        amount DECIMAL(10, 2) NOT NULL,
        frequency VARCHAR(50) NOT NULL,
        status VARCHAR(50) DEFAULT 'active',
        start_date DATE NOT NULL,
        end_date DATE,
        next_payment_date DATE,
        last_payment_date DATE,
        total_paid DECIMAL(10, 2) DEFAULT 0,
        payment_method VARCHAR(100),
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Sponsorships table created');

    // Create sponsorship_payments table
    console.log('🔄 Creating sponsorship_payments table...');
    await client.query(`
      CREATE TABLE IF NOT EXISTS sponsorship_payments (
        id SERIAL PRIMARY KEY,
        sponsorship_id INTEGER NOT NULL REFERENCES sponsorships(id) ON DELETE CASCADE,
        amount DECIMAL(10, 2) NOT NULL,
        payment_date DATE NOT NULL,
        payment_method VARCHAR(100),
        transaction_id VARCHAR(255),
        status VARCHAR(50) DEFAULT 'completed',
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Sponsorship payments table created');

    // Create indexes
    console.log('🔄 Creating indexes...');
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_sponsorships_child ON sponsorships(child_id);
      CREATE INDEX IF NOT EXISTS idx_sponsorships_status ON sponsorships(status);
      CREATE INDEX IF NOT EXISTS idx_sponsorships_email ON sponsorships(sponsor_email);
      CREATE INDEX IF NOT EXISTS idx_sponsorship_payments_sponsorship ON sponsorship_payments(sponsorship_id);
      CREATE INDEX IF NOT EXISTS idx_sponsorship_payments_date ON sponsorship_payments(payment_date);
    `);
    console.log('✅ Indexes created');

    // Get some children IDs for sample data
    const childrenResult = await client.query('SELECT id FROM children LIMIT 5');
    
    if (childrenResult.rows.length > 0) {
      console.log('🔄 Inserting sample sponsorships...');
      
      const children = childrenResult.rows;
      
      // Insert sample sponsorships
      await client.query(`
        INSERT INTO sponsorships (child_id, sponsor_name, sponsor_email, sponsor_contact, sponsor_type, amount, frequency, status, start_date, next_payment_date, total_paid)
        VALUES 
          ($1, 'Mohammed Al-Rashid', 'rashid@email.com', '+1234567890', 'individual', 100, 'Monthly', 'active', '2026-01-01', '2026-06-01', 500),
          ($2, 'Fatima Al-Zahra Foundation', 'info@fzfoundation.org', '+9876543210', 'organization', 150, 'Monthly', 'active', '2026-02-01', '2026-06-01', 600),
          ($3, 'Ibrahim Khalil', 'ibrahim7@gmail.com', '+1122334455', 'individual', 500, 'Quarterly', 'active', '2026-01-15', '2026-07-15', 1000),
          ($4, 'Global Care NGO', 'contact@globalcare.org', '+5544332211', 'organization', 1200, 'Annually', 'paused', '2025-12-01', '2026-12-01', 1200),
          ($5, 'Amina Hassan', 'amina.h@email.com', '+6677889900', 'individual', 80, 'Monthly', 'active', '2026-03-01', '2026-06-01', 240)
      `, [children[0]?.id, children[1]?.id, children[2]?.id, children[3]?.id, children[4]?.id || children[0]?.id]);
      
      console.log('✅ Sample sponsorships inserted');
    } else {
      console.log('⚠️  No children found, skipping sample sponsorships');
    }

    await client.query('COMMIT');
    console.log('✅ Sponsorships setup completed successfully!');

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Error:', error.message);
    console.error('Stack:', error.stack);
    throw error;
  } finally {
    await client.end();
    console.log('\n✅ Setup completed\n');
    process.exit(0);
  }
}

createSponsorshipsTable().catch(err => {
  console.error('❌ Migration failed:', err);
  process.exit(1);
});
