const { PrismaClient } = require('../src/generated/prisma');

// Create Prisma Client instance
const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
});

// Handle connection
prisma.$connect()
  .then(() => {
    console.log('✅ Prisma Client connected to PostgreSQL');
  })
  .catch((error) => {
    console.error('❌ Prisma Client connection failed:', error);
    process.exit(1);
  });

// Graceful shutdown
process.on('beforeExit', async () => {
  await prisma.$disconnect();
  console.log('👋 Prisma Client disconnected');
});

module.exports = prisma;
