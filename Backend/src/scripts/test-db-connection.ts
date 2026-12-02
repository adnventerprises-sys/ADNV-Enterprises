import { prisma } from '../config/prisma.js'

function getSafeErrorCode(error: unknown): string | undefined {
  if (typeof error !== 'object' || error === null) return undefined

  const code =
    'errorCode' in error && typeof error.errorCode === 'string'
      ? error.errorCode
      : 'code' in error && typeof error.code === 'string'
        ? error.code
        : undefined

  return code && /^[A-Z0-9_]+$/.test(code) ? code : undefined
}

async function testConnection(): Promise<void> {
  try {
    await prisma.$queryRaw`SELECT 1`
    console.log('Supabase PostgreSQL connected successfully!')
  } catch (error) {
    console.error('Supabase PostgreSQL connection failed.')
    const code = getSafeErrorCode(error)
    if (code) console.error(`Safe error code: ${code}`)
    process.exitCode = 1
  } finally {
    try {
      await prisma.$disconnect()
    } catch {
      console.error('Prisma Client could not disconnect cleanly.')
      process.exitCode = 1
    }
  }
}

void testConnection()
