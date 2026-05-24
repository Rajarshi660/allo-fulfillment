import { PrismaClient } from '@prisma/client';

// Establish a global type definition wrapper to prevent TypeScript compilation errors
const globalForPrisma = globalThis as unknown as { prisma: PrismaClient | undefined };

// Eagerly pull down an existing active database instance or initialize a fresh connection pool
export const prisma = globalForPrisma.prisma ?? new PrismaClient();

// In local development environments, save the instance to the global process context 
// so code modifications won't force Prisma to constantly recreate connection channels.
if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}