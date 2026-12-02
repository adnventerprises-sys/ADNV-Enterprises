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

let adapterConnectionString = connectionString
let ssl: { ca: string; rejectUnauthorized: boolean } | undefined

if (env.DATABASE_CA_CERT_BASE64) {
  const caCertificate = Buffer.from(env.DATABASE_CA_CERT_BASE64, 'base64').toString('utf8')
  if (
    !caCertificate.includes('-----BEGIN CERTIFICATE-----') ||
    !caCertificate.includes('-----END CERTIFICATE-----')
  ) {
    throw new Error('DATABASE_CA_CERT_BASE64 must contain a base64-encoded PEM certificate.')
  }

  const databaseUrl = new URL(connectionString)
  databaseUrl.searchParams.delete('sslmode')
  databaseUrl.searchParams.delete('sslrootcert')
  adapterConnectionString = databaseUrl.toString()
  ssl = { ca: caCertificate, rejectUnauthorized: true }
}

const adapter = new PrismaPg({
  connectionString: adapterConnectionString,
  ...(ssl ? { ssl } : {}),
})

export const prisma = new PrismaClient({ adapter })
