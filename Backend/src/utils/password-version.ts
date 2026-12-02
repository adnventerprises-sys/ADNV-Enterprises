import { createHmac, timingSafeEqual } from 'node:crypto'

export function createPasswordVersion(passwordHash: string, secret: string): string {
  return createHmac('sha256', secret).update(passwordHash).digest('hex')
}

export function matchesPasswordVersion(
  passwordHash: string,
  secret: string,
  value: unknown,
): boolean {
  if (typeof value !== 'string' || !/^[0-9a-f]{64}$/i.test(value)) return false
  const expected = Buffer.from(createPasswordVersion(passwordHash, secret), 'hex')
  const actual = Buffer.from(value, 'hex')
  return actual.length === expected.length && timingSafeEqual(actual, expected)
}
