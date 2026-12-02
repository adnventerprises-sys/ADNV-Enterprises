import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'
import { prisma } from '../config/prisma.js'
import { EmployerStatus, UserRole } from '../generated/prisma/enums.js'
import { HttpError } from '../utils/http-error.js'
import type { LoginResponse } from '../types/auth.js'
import type { CandidateLoginInput } from '../validators/candidateAuth.validator.js'

const ACCESS_TOKEN_TTL_SECONDS = 60 * 60

export async function loginEmployer(input: CandidateLoginInput): Promise<LoginResponse> {
  const user = await prisma.user.findFirst({
    where: { email: { equals: input.email, mode: 'insensitive' } },
    select: {
      id: true,
      email: true,
      passwordHash: true,
      role: true,
      employerProfile: { select: { status: true } },
    },
  })

  if (
    !user ||
    user.role !== UserRole.EMPLOYER ||
    !(await bcrypt.compare(input.password, user.passwordHash))
  ) {
    throw new HttpError(401, 'INVALID_CREDENTIALS', 'Email or password is incorrect.')
  }
  if (!user.employerProfile || user.employerProfile.status !== EmployerStatus.ACTIVE) {
    throw new HttpError(
      403,
      'EMPLOYER_PENDING_VERIFICATION',
      'Your employer account must be verified by an administrator before you can sign in.',
    )
  }

  const accessToken = jwt.sign(
    {},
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
