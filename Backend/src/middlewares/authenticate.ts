import type { RequestHandler } from 'express'
import jwt, { type JwtPayload } from 'jsonwebtoken'
import { z } from 'zod'
import { env } from '../config/env.js'
import { prisma } from '../config/prisma.js'
import { UserRole } from '../generated/prisma/enums.js'
import { HttpError } from '../utils/http-error.js'
import { matchesPasswordVersion } from '../utils/password-version.js'

const userIdSchema = z.string().uuid()

export const authenticate: RequestHandler = async (request, _response, next) => {
  const authorization = request.header('authorization')
  const [scheme, token, ...extra] = authorization?.trim().split(/\s+/) ?? []

  if (scheme !== 'Bearer' || !token || extra.length > 0) {
    next(new HttpError(401, 'AUTHENTICATION_REQUIRED', 'A Bearer token is required.'))
    return
  }

  let payload: JwtPayload
  try {
    const verified = jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] })
    if (typeof verified === 'string' || typeof verified.sub !== 'string') {
      throw new Error('Invalid JWT subject.')
    }
    payload = verified
  } catch {
    next(new HttpError(401, 'INVALID_TOKEN', 'The access token is invalid or expired.'))
    return
  }

  const subject = userIdSchema.safeParse(payload.sub)
  if (!subject.success) {
    next(new HttpError(401, 'INVALID_TOKEN', 'The access token is invalid or expired.'))
    return
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: subject.data },
      select: { id: true, email: true, role: true, passwordHash: true },
    })

    if (!user) {
      next(new HttpError(401, 'INVALID_TOKEN', 'The access token is invalid or expired.'))
      return
    }

    if (
      user.role === UserRole.ADMIN &&
      !matchesPasswordVersion(user.passwordHash, env.JWT_SECRET, payload.passwordVersion)
    ) {
      next(new HttpError(401, 'INVALID_TOKEN', 'The access token is invalid or expired.'))
      return
    }

    request.user = { id: user.id, email: user.email, role: user.role }
    next()
  } catch (error) {
    next(error)
  }
}

export const optionalAuthenticate: RequestHandler = (request, response, next) => {
  if (!request.header('authorization')) {
    next()
    return
  }
  void authenticate(request, response, next)
}