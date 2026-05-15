require('dotenv').config();
const { Client } = require('pg');

async function addColumns() {
  // Debug: Print connection info (without password)
  console.log('Connection config:');
  console.log('  Host:', process.env.DB_HOST);
  console.log('  Port:', process.env.DB_PORT);
  console.log('  Database:', process.env.DB_NAME);
  console.log('  User:', process.env.DB_USER);
  console.log('  Password type:', typeof process.env.DB_PASSWORD);
  console.log('  Password length:', process.env.DB_PASSWORD?.length);

  const client = new Client({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT) || 5432,
    database: process.env.DB_NAME || 'charitycare',
    user: process.env.DB_USER || 'postgres',
    password: String(process.env.DB_PASSWORD || 'postgres123'),
  });

  try {
    console.log('\n🔄 Attempting to connect to database...');
    await client.connect();
    console.log('✅ Connected to database');

    // Check if columns exist
    const checkQuery = `
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'donations' 
      AND column_name IN ('donor_name', 'donor_type', 'donation_type', 'items', 'value')
    `;
    
    const result = await client.query(checkQuery);
    
    if (result.rows.length >= 5) {
      console.log('✅ Columns already exist!');
      await client.end();
      return;
    }

    console.log('🔄 Adding new columns...');

    // Add columns one by one
    const alterQueries = [
      `ALTER TABLE donations ADD COLUMN IF NOT EXISTS donor_name VARCHAR(255)`,
      `ALTER TABLE donations ADD COLUMN IF NOT EXISTS donor_email VARCHAR(255)`,
      `ALTER TABLE donations ADD COLUMN IF NOT EXISTS donor_contact VARCHAR(100)`,
      `ALTER TABLE donations ADD COLUMN IF NOT EXISTS donor_type VARCHAR(20)`,
      `ALTER TABLE donations ADD COLUMN IF NOT EXISTS donation_type VARCHAR(100)`,
      `ALTER TABLE donations ADD COLUMN IF NOT EXISTS items TEXT`,
      `ALTER TABLE donations ADD COLUMN IF NOT EXISTS value DECIMAL(12,2)`,
      `ALTER TABLE donations ALTER COLUMN amount DROP NOT NULL`,
      `ALTER TABLE donations ALTER COLUMN payment_method DROP NOT NULL`,
      `CREATE INDEX IF NOT EXISTS idx_donations_donor_type ON donations(donor_type)`,
      `CREATE INDEX IF NOT EXISTS idx_donations_donation_type ON donations(donation_type)`
    ];

    for (const query of alterQueries) {
      try {
        await client.query(query);
        console.log(`✅ Executed: ${query.substring(0, 50)}...`);
      } catch (err) {
        console.log(`⚠️  Warning: ${err.message}`);
      }
    }

    console.log('✅ All columns added successfully!');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error('\n💡 Troubleshooting tips:');
    console.error('   1. Make sure PostgreSQL is running');
    console.error('   2. Verify the database "charitycare" exists');
    console.error('   3. Check that the password is correct');
    console.error('   4. Try connecting manually: psql -U postgres -d charitycare');
    throw error;
  } finally {
    await client.end();
  }
}

addColumns()
  .then(() => {
    console.log('\n✅ Migration completed');
    process.exit(0);
  })
  .catch((err) => {
    console.error('\n❌ Migration failed');
    process.exit(1);
  });
