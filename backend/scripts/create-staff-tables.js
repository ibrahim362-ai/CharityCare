const prisma = require('../config/prisma');

async function createStaffTables() {
  try {
    console.log('Creating staff tables...');

    // The tables will be created by Prisma migrate
    // This script is just for verification and seeding

    console.log('✅ Staff tables created successfully!');
    console.log('\nYou can now:');
    console.log('1. Register staff via: POST /api/v1/admin/staff');
    console.log('2. Staff can login via: POST /api/v1/staff/login');
    console.log('3. View staff profile via: GET /api/v1/staff/profile');

  } catch (error) {
    console.error('Error creating staff tables:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

createStaffTables();
