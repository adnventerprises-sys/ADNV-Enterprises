import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'
import { prisma } from '../config/prisma.js'
import { UserRole } from '../generated/prisma/enums.js'
import { HttpError } from '../utils/http-error.js'
import { createPasswordVersion } from '../utils/password-version.js'
import type { AdminLoginInput } from '../validators/adminAuth.validator.js'
import type { AdminLoginResponse } from '../types/auth.js'

const ACCESS_TOKEN_TTL_SECONDS = 60 * 60

export async function loginAdmin(input: AdminLoginInput): Promise<AdminLoginResponse> {
  const user = await prisma.user.findFirst({
    where: { email: { equals: input.email, mode: 'insensitive' } },
    select: { id: true, email: true, passwordHash: true, role: true },
  })

  if (!user || !(await bcrypt.compare(input.password, user.passwordHash))) {
    throw new HttpError(401, 'INVALID_CREDENTIALS', 'Email or password is incorrect.')
  }

  if (user.role !== UserRole.ADMIN) {
    throw new HttpError(403, 'ADMIN_ACCESS_REQUIRED', 'Admin access is required.')
  }

  const accessToken = jwt.sign(
    { passwordVersion: createPasswordVersion(user.passwordHash, env.JWT_SECRET) },
    env.JWT_SECRET,
    {
      algorithm: 'HS256',
      subject: user.id,
      expiresIn: ACCESS_TOKEN_TTL_SECONDS,
    },
  )

  return {
    accessToken,
    tokenType: 'Bearer',
    expiresIn: ACCESS_TOKEN_TTL_SECONDS,
    user: { id: user.id, email: user.email, role: user.role },
  }
}