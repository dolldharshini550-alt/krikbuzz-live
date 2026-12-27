const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
});

const connectDatabase = async () => {
  await prisma.$connect();
  console.log('SQLite connected via Prisma ORM');
};

module.exports = { prisma, connectDatabase };
