import { PrismaClient } from '@prisma/client';

const createClient = () =>
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  });

declare global {
  var prismaGlobal: PrismaClient | undefined;
}

const prisma = globalThis.prismaGlobal ?? createClient();

export default prisma;

// Reuse the connection pool across hot reloads in development.
if (process.env.NODE_ENV !== 'production') globalThis.prismaGlobal = prisma;
