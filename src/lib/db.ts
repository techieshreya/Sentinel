import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

const connectionString = process.env.DATABASE_URL || 'postgresql://sentinel:sentinelpassword@localhost:5432/sentinelDB?schema=public';

const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const prisma = globalForPrisma.prisma || new PrismaClient({ adapter });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

export const db = {
  transaction: {
    create: async (args: { data: { id: string; amount: number; currency: string; userId: string; status: string } }) => {
      return await prisma.transaction.create({
        data: {
          id: args.data.id,
          amount: args.data.amount,
          currency: args.data.currency,
          userId: args.data.userId,
          status: args.data.status,
        },
      });
    },
    update: async (args: { where: { id: string }; data: { status?: string; aiDecisionLogs?: string } }) => {
      return await prisma.transaction.update({
        where: args.where,
        data: args.data,
      });
    },
    findUnique: async (args: { where: { id: string } }) => {
      return await prisma.transaction.findUnique(args);
    },
  },
  idempotencyKey: {
    upsert: async (args: { where: { id: string }; create: { id: string; status: string }; update: { status: string } }) => {
      return await prisma.idempotencyKey.upsert(args);
    },
    findUnique: async (args: { where: { id: string } }) => {
      return await prisma.idempotencyKey.findUnique(args);
    },
  },
};