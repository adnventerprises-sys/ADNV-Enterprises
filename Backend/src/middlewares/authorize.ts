import type { RequestHandler } from 'express'
import type { UserRole } from '../generated/prisma/enums.js'
import { HttpError } from '../utils/http-error.js'

export function authorize(...allowedRoles: UserRole[]): RequestHandler {
  return (request, _response, next) => {
    if (!request.user) {
      next(new HttpError(401, 'AUTHENTICATION_REQUIRED', 'Authentication is required.'))
      return
    }

    if (!allowedRoles.includes(request.user.role)) {
      next(new HttpError(403, 'FORBIDDEN', 'You do not have permission to access this resource.'))
      return
    }

    next()
  }
}