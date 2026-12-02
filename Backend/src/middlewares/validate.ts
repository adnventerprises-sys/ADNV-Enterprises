import type { RequestHandler } from 'express'
import type { ZodType } from 'zod'
import { HttpError } from '../utils/http-error.js'

type RequestSection = 'body' | 'params' | 'query'

export function validate(schema: ZodType, section: RequestSection = 'body'): RequestHandler {
  return (request, _response, next) => {
    const result = schema.safeParse(request[section])

    if (!result.success) {
      const message = result.error.issues
        .map((issue) => {
          const path = issue.path.length > 0 ? `${issue.path.join('.')}: ` : ''
          return `${path}${issue.message}`
        })
        .join('; ')

      next(new HttpError(400, 'VALIDATION_ERROR', message, result.error.issues))
      return
    }

    Object.defineProperty(request, section, {
      configurable: true,
      enumerable: true,
      value: result.data,
      writable: true,
    })
    next()
  }
}