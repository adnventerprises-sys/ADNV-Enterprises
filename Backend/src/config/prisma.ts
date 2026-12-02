import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '../generated/prisma/client.js'
import { env } from './env.js'

const connectionString = process.env.DATABASE_URL?.trim()

if (!connectionString) {
  throw new Error('DATABASE_URL is required to initialize Prisma Client.')
}

if (env.NODE_ENV === 'production') {
  let databaseUrl: URL
  try {
    databaseUrl = new URL(connectionString)
  } catch {
    throw new Error('DATABASE_URL must be a valid PostgreSQL URL.')
  }
  const sslMode = databaseUrl.searchParams.get('sslmode')
  if (!sslMode || !['require', 'verify-ca', 'verify-full'].includes(sslMode)) {
    throw new Error('DATABASE_URL must enable TLS with sslmode=require or stronger in production.')
  }
}

const adapter = new PrismaPg({ connectionString })

export const prisma = new PrismaClient({ adapter })
