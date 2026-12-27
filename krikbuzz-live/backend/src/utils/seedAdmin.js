require('dotenv').config();
const bcrypt = require('bcryptjs');
const { prisma, connectDatabase } = require('../config/prisma');

const seedAdmin = async () => {
  const name = process.env.ADMIN_NAME || 'Arena Admin';
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    console.error('Missing ADMIN_EMAIL or ADMIN_PASSWORD in environment variables.');
    process.exit(1);
  }

  try {
    await connectDatabase();
    const normalizedEmail = email.trim().toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });

    if (existing) {
      if (existing.role !== 'ADMIN') {
        await prisma.user.update({
          where: { id: existing.id },
          data: { role: 'ADMIN' },
        });
        console.log(`Promoted existing user (${normalizedEmail}) to ADMIN.`);
      } else {
        console.log(`Admin account already exists: ${normalizedEmail}`);
      }
    } else {
      const hashedPassword = await bcrypt.hash(password, 12);
      await prisma.user.create({
        data: {
          name: name.trim(),
          email: normalizedEmail,
          password: hashedPassword,
          role: 'ADMIN',
        },
      });
      console.log(`Initial ADMIN account created: ${normalizedEmail}`);
    }
  } catch (error) {
    console.error('Admin seed failed:', error.message);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
};

seedAdmin();
