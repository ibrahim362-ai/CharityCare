require('dotenv').config();
const { Client } = require('pg');

async function createConsumptionTable() {
  const client = new Client({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT) || 5432,
    database: process.env.DB_NAME || 'charitycare',
    user: process.env.DB_USER || 'postgres',
    password: String(process.env.DB_PASSWORD || 'postgres123'),
  });

  try {
    await client.connect();
    console.log('✅ Connected to database');

    console.log('🔄 Creating consumption table...');

    // Create consumption table
    await client.query(`
      CREATE TABLE IF NOT EXISTS consumption (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        inventory_id UUID REFERENCES inventory(id) ON DELETE CASCADE,
        quantity DECIMAL(10,2) NOT NULL,
        unit VARCHAR(50) NOT NULL,
        consumed_by VARCHAR(255),
        purpose TEXT,
        notes TEXT,
        recorded_by UUID REFERENCES users(id) ON DELETE SET NULL,
        consumption_date DATE DEFAULT CURRENT_DATE,
        created_at TIMESTAMP DEFAULT NOW()
      );
    `);

    console.log('✅ Consumption table created');

    // Create indexes
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_consumption_inventory_id ON consumption(inventory_id);
      CREATE INDEX IF NOT EXISTS idx_consumption_date ON consumption(consumption_date);
      CREATE INDEX IF NOT EXISTS idx_consumption_recorded_by ON consumption(recorded_by);
    `);

    console.log('✅ Indexes created');
    console.log('✅ Consumption setup completed successfully!');

  } catch (error) {
    console.error('❌ Error:', error.message);
    throw error;
  } finally {
    await client.end();
  }
}

createConsumptionTable()
  .then(() => {
    console.log('\n✅ Setup completed');
    process.exit(0);
  })
  .catch((err) => {
    console.error('\n❌ Setup failed');
    process.exit(1);
  });
