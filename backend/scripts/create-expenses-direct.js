const { Client } = require('pg');
require('dotenv').config();

async function createExpensesTable() {
  // Create client with explicit string conversion
  const client = new Client({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT) || 5432,
    database: process.env.DB_NAME || 'charitycare',
    user: process.env.DB_USER || 'postgres',
    password: String(process.env.DB_PASSWORD).trim() || 'postgres123',
  });
  
  try {
    console.log('🔄 Connecting to database...');
    console.log('Host:', process.env.DB_HOST);
    console.log('Database:', process.env.DB_NAME);
    console.log('User:', process.env.DB_USER);
    
    await client.connect();
    console.log('✅ Connected to database');
    
    await client.query('BEGIN');

    // Create expenses table
    console.log('🔄 Creating expenses table...');
    await client.query(`
      CREATE TABLE IF NOT EXISTS expenses (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        amount DECIMAL(10, 2) NOT NULL,
        category VARCHAR(100) NOT NULL,
        status VARCHAR(50) DEFAULT 'pending',
        payment_method VARCHAR(100),
        vendor VARCHAR(255),
        receipt_url VARCHAR(500),
        paid_by INTEGER REFERENCES users(id),
        approved_by INTEGER REFERENCES users(id),
        expense_date DATE NOT NULL,
        due_date DATE,
        paid_date DATE,
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Expenses table created');

    // Create budgets table
    console.log('🔄 Creating budgets table...');
    await client.query(`
      CREATE TABLE IF NOT EXISTS budgets (
        id SERIAL PRIMARY KEY,
        category VARCHAR(100) NOT NULL UNIQUE,
        allocated_amount DECIMAL(10, 2) NOT NULL,
        spent_amount DECIMAL(10, 2) DEFAULT 0,
        period VARCHAR(50) DEFAULT 'monthly',
        start_date DATE NOT NULL,
        end_date DATE NOT NULL,
        status VARCHAR(50) DEFAULT 'active',
        created_by INTEGER REFERENCES users(id),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Budgets table created');

    // Create indexes
    console.log('🔄 Creating indexes...');
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_expenses_category ON expenses(category);
      CREATE INDEX IF NOT EXISTS idx_expenses_status ON expenses(status);
      CREATE INDEX IF NOT EXISTS idx_expenses_date ON expenses(expense_date);
      CREATE INDEX IF NOT EXISTS idx_budgets_category ON budgets(category);
      CREATE INDEX IF NOT EXISTS idx_budgets_period ON budgets(period);
    `);
    console.log('✅ Indexes created');

    // Insert sample budgets
    console.log('🔄 Inserting sample budgets...');
    await client.query(`
      INSERT INTO budgets (category, allocated_amount, spent_amount, period, start_date, end_date, status)
      VALUES 
        ('Medical', 1300, 1150, 'monthly', '2026-05-01', '2026-05-31', 'active'),
        ('Utilities', 300, 280, 'monthly', '2026-05-01', '2026-05-31', 'active'),
        ('Salaries', 5000, 4500, 'monthly', '2026-05-01', '2026-05-31', 'active'),
        ('Education', 1500, 130, 'monthly', '2026-05-01', '2026-05-31', 'active'),
        ('Maintenance', 3500, 3320, 'monthly', '2026-05-01', '2026-05-31', 'active')
      ON CONFLICT (category) DO NOTHING
    `);
    console.log('✅ Sample budgets inserted');

    // Insert sample expenses
    console.log('🔄 Inserting sample expenses...');
    await client.query(`
      INSERT INTO expenses (title, description, amount, category, status, vendor, expense_date, due_date)
      VALUES 
        ('Monthly Food Supplies', 'Bulk purchase of rice, oil, and vegetables', 1200, 'Utilities', 'paid', 'Admin User', '2026-03-17', '2026-03-17'),
        ('Medical Checkup - Bilal', 'Routine health checkup', 150, 'Medical', 'paid', 'Carla Ahmed', '2026-04-05', '2026-04-05'),
        ('School Supplies Q2', 'Books, stationery, uniforms', 320, 'Education', 'approved', 'Rahim Hassan', '2026-04-06', '2026-04-06'),
        ('Electricity Bill - April', 'Monthly electricity charges', 280, 'Utilities', 'pending', 'Admin User', '2026-04-05', '2026-04-05'),
        ('Staff Salaries - March', 'Monthly salary payment for all staff', 4500, 'Salaries', 'paid', 'Admin User', '2026-03-09', '2026-03-09'),
        ('Roof Repair - Block B', 'Emergency roof repair after storm', 820, 'Maintenance', 'paid', 'Admin User', '2026-03-22', '2026-03-22')
    `);
    console.log('✅ Sample expenses inserted');

    await client.query('COMMIT');
    console.log('✅ Expenses and budgets setup completed successfully!');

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

createExpensesTable().catch(err => {
  console.error('❌ Migration failed:', err);
  process.exit(1);
});
