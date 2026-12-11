import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { hash } from 'bcryptjs';
import { PrismaClient } from '../src/generated/prisma/client.js';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error('DATABASE_URL is not set');

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

try {
  const email = 'admin@khmer-table.local';
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    if (existing.role !== 'ADMIN') {
      throw new Error(`${email} already exists without the ADMIN role; use the documented development seed instead.`);
    }
    console.log('The local admin account already exists.');
  } else {
    const idCollision = await prisma.user.findUnique({ where: { id: 'admin-demo' } });
    if (idCollision) throw new Error('The local admin ID is already in use.');
    await prisma.user.create({
      data: {
        id: 'admin-demo',
        displayName: 'Khmer Table Admin',
        email,
        passwordHash: await hash('AdminDemo123!', 12),
        role: 'ADMIN',
      },
    });
    console.log('Created the local admin account.');
  }
} finally {
  await prisma.$disconnect();
}
