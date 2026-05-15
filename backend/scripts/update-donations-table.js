const pool = require('../config/database');

const updateDonationsTable = async () => {
  const client = await pool.connect();
  
  try {
    console.log('🔄 Updating donations table...');

    // Check if columns already exist
    const columnCheck = await client.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'donations' 
      AND column_name IN ('donor_name', 'donor_email', 'donor_contact', 'donor_type', 'donation_type', 'items', 'value')
    `);

    if (columnCheck.rows.length === 7) {
      console.log('✅ All columns already exist!');
      return;
    }

    await client.query('BEGIN');

    // Add new columns for in-kind donations (one at a time to avoid errors)
    const columns = [
      { name: 'donor_name', type: 'VARCHAR(255)' },
      { name: 'donor_email', type: 'VARCHAR(255)' },
      { name: 'donor_contact', type: 'VARCHAR(100)' },
      { name: 'donor_type', type: 'VARCHAR(20)' },
      { name: 'donation_type', type: 'VARCHAR(100)' },
      { name: 'items', type: 'TEXT' },
      { name: 'value', type: 'DECIMAL(12,2)' }
    ];

    for (const col of columns) {
      try {
        await client.query(`ALTER TABLE donations ADD COLUMN IF NOT EXISTS ${col.name} ${col.type}`);
        console.log(`✅ Added column: ${col.name}`);
      } catch (err) {
        console.log(`⚠️  Column ${col.name} might already exist:`, err.message);
      }
    }

    // Add check constraint for donor_type
    try {
      await client.query(`
        DO $$ 
        BEGIN
          IF NOT EXISTS (
            SELECT 1 FROM pg_constraint 
            WHERE conname = 'donations_donor_type_check'
          ) THEN
            ALTER TABLE donations 
            ADD CONSTRAINT donations_donor_type_check 
            CHECK (donor_type IN ('individual', 'company', 'government'));
          END IF;
        END $$;
      `);
      console.log('✅ Added donor_type constraint');
    } catch (err) {
      console.log('⚠️  Constraint might already exist:', err.message);
    }

    // Make amount nullable for in-kind donations
    try {
      await client.query(`ALTER TABLE donations ALTER COLUMN amount DROP NOT NULL`);
      console.log('✅ Made amount nullable');
    } catch (err) {
      console.log('⚠️  Amount column might already be nullable:', err.message);
    }

    // Make payment_method nullable for in-kind donations
    try {
      await client.query(`ALTER TABLE donations ALTER COLUMN payment_method DROP NOT NULL`);
      console.log('✅ Made payment_method nullable');
    } catch (err) {
      console.log('⚠️  Payment_method column might already be nullable:', err.message);
    }

    // Add indexes
    try {
      await client.query(`CREATE INDEX IF NOT EXISTS idx_donations_donor_type ON donations(donor_type)`);
      console.log('✅ Added donor_type index');
    } catch (err) {
      console.log('⚠️  Index might already exist:', err.message);
    }

    try {
      await client.query(`CREATE INDEX IF NOT EXISTS idx_donations_donation_type ON donations(donation_type)`);
      console.log('✅ Added donation_type index');
    } catch (err) {
      console.log('⚠️  Index might already exist:', err.message);
    }

    await client.query('COMMIT');
    console.log('✅ Donations table updated successfully!');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Update failed:', error);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
};

// Run update
updateDonationsTable()
  .then(() => {
    console.log('✅ Update completed');
    process.exit(0);
  })
  .catch((err) => {
    console.error('❌ Update error:', err);
    process.exit(1);
  });
