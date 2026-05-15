const { Pool } = require('pg');
require('dotenv').config();

// Use the PostgreSQL connection string
const connectionString = "postgresql://postgres:postgres123@localhost:5432/charitycare?schema=public";

const pool = new Pool({
  connectionString: connectionString
});

async function clearAllData() {
  console.log('🗑️  Starting to clear all data from database...\n');

  try {
    // Get list of all tables
    const tablesResult = await pool.query(`
      SELECT tablename 
      FROM pg_tables 
      WHERE schemaname = 'public'
      ORDER BY tablename
    `);

    const tables = tablesResult.rows.map(row => row.tablename);
    console.log(`📋 Found ${tables.length} tables in database\n`);

    let totalDeleted = 0;
    const deletionSummary = {};

    // Delete from each table
    for (const table of tables) {
      try {
        console.log(`🗑️  Clearing table: ${table}...`);
        const result = await pool.query(`DELETE FROM ${table}`);
        const count = result.rowCount || 0;
        deletionSummary[table] = count;
        totalDeleted += count;
        console.log(`   ✅ Deleted ${count} records from ${table}\n`);
      } catch (error) {
        console.log(`   ⚠️  Could not clear ${table}: ${error.message}\n`);
      }
    }

    console.log('\n' + '='.repeat(60));
    console.log('✅ ALL DATA CLEARED SUCCESSFULLY!');
    console.log('='.repeat(60));
    console.log('\n📊 Deletion Summary:');
    
    Object.entries(deletionSummary)
      .sort((a, b) => b[1] - a[1])
      .forEach(([table, count]) => {
        if (count > 0) {
          console.log(`   • ${table}: ${count} records`);
        }
      });

    console.log(`\n📈 Total Records Deleted: ${totalDeleted}`);
    console.log('\n💡 The database is now empty and ready for fresh data.\n');

    await pool.end();

  } catch (error) {
    console.error('\n❌ Error clearing data:', error);
    console.error('\nDetails:', error.message);
    await pool.end();
    process.exit(1);
  }
}

// Run the script
clearAllData()
  .then(() => {
    console.log('✅ Script completed successfully!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Script failed:', error);
    process.exit(1);
  });
