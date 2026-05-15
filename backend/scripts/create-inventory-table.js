require('dotenv').config();
const { Client } = require('pg');

async function createInventoryTable() {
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

    console.log('🔄 Creating inventory table...');

    // Create inventory table
    await client.query(`
      CREATE TABLE IF NOT EXISTS inventory (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        item_name VARCHAR(255) NOT NULL,
        category VARCHAR(100) NOT NULL,
        main_qty DECIMAL(10,2) NOT NULL DEFAULT 0,
        main_unit VARCHAR(50) NOT NULL,
        weekly_qty DECIMAL(10,2) NOT NULL DEFAULT 0,
        weekly_unit VARCHAR(50) NOT NULL,
        daily_qty DECIMAL(10,2) NOT NULL DEFAULT 0,
        daily_unit VARCHAR(50) NOT NULL,
        daily_level VARCHAR(20) DEFAULT 'normal',
        min_threshold DECIMAL(10,2) DEFAULT 0,
        max_threshold DECIMAL(10,2) DEFAULT 0,
        created_by UUID REFERENCES users(id) ON DELETE SET NULL,
        updated_at TIMESTAMP DEFAULT NOW(),
        created_at TIMESTAMP DEFAULT NOW()
      );
    `);

    console.log('✅ Inventory table created');

    // Create inventory transactions table
    await client.query(`
      CREATE TABLE IF NOT EXISTS inventory_transactions (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        inventory_id UUID REFERENCES inventory(id) ON DELETE CASCADE,
        transaction_type VARCHAR(20) NOT NULL,
        quantity DECIMAL(10,2) NOT NULL,
        unit VARCHAR(50) NOT NULL,
        notes TEXT,
        performed_by UUID REFERENCES users(id) ON DELETE SET NULL,
        created_at TIMESTAMP DEFAULT NOW()
      );
    `);

    console.log('✅ Inventory transactions table created');

    // Create indexes
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_inventory_category ON inventory(category);
      CREATE INDEX IF NOT EXISTS idx_inventory_daily_level ON inventory(daily_level);
      CREATE INDEX IF NOT EXISTS idx_inventory_transactions_inventory_id ON inventory_transactions(inventory_id);
    `);

    console.log('✅ Indexes created');

    // Insert sample data
    await client.query(`
      INSERT INTO inventory (item_name, category, main_qty, main_unit, weekly_qty, weekly_unit, daily_qty, daily_unit, daily_level, min_threshold)
      VALUES 
        ('Rice', 'food', 85, 'kg', 20, 'kg', 5, 'kg', 'low', 10),
        ('Cooking Oil', 'food', 30, 'liters', 8, 'liters', 2, 'liters', 'low', 5),
        ('Children Clothes', 'clothes', 45, 'sets', 10, 'sets', 3, 'sets', 'low', 5),
        ('Vitamins', 'medicine', 18, 'boxes', 5, 'boxes', 2, 'boxes', 'low', 3),
        ('Notebooks', 'supplies', 60, 'pcs', 15, 'pcs', 4, 'pcs', 'low', 10),
        ('Milk', 'food', 40, 'liters', 12, 'liters', 2, 'liters', 'low', 8),
        ('First Aid Kits', 'medicine', 6, 'kits', 3, 'kits', 1, 'kits', 'low', 2),
        ('Bread', 'food', 0, 'loaves', 20, 'loaves', 3, 'loaves', 'low', 5)
      ON CONFLICT DO NOTHING;
    `);

    console.log('✅ Sample data inserted');
    console.log('✅ Inventory setup completed successfully!');

  } catch (error) {
    console.error('❌ Error:', error.message);
    throw error;
  } finally {
    await client.end();
  }
}

createInventoryTable()
  .then(() => {
    console.log('\n✅ Setup completed');
    process.exit(0);
  })
  .catch((err) => {
    console.error('\n❌ Setup failed');
    process.exit(1);
  });
