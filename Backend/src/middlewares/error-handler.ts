import type { ErrorRequestHandler } from 'express'
import { Prisma } from '../generated/prisma/client.js'
import { HttpError } from '../utils/http-error.js'

const redactConnectionSecrets = (message: string) =>
  message
    .replace(/postgres(?:ql)?:\/\/[^\s"'`]+/gi, '[redacted PostgreSQL URL]')
    .replace(/\b(password|pass|pwd)\s*([=:])\s*([^\s,;]+)/gi, '$1$2[redacted]')

export const errorHandler: ErrorRequestHandler = (error, _request, response, next) => {
  if (response.headersSent) {
    next(error)
    return
  }

  if (error instanceof HttpError) {
    response.status(error.statusCode).json({
      error: {
        code: error.code,
        message: error.message,
        ...(error.details === undefined ? {} : { details: error.details }),
      },
    })
    return
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') {
      response.status(409).json({
        error: {
          code: 'CONFLICT',
          message: 'A record with one of these unique values already exists.',
        },
      })
      return
    }
    if (error.code === 'P2025') {
      response.status(404).json({
        error: { code: 'NOT_FOUND', message: 'The requested record was not found.' },
      })
      return
    }
    if (error.code === 'P2034') {
      response.status(409).json({
        error: {
          code: 'CONCURRENT_UPDATE',
          message: 'The request conflicted with another update. Please retry.',
        },
      })
      return
    }
  }

  if (error instanceof SyntaxError && 'body' in error) {
    response.status(400).json({
      error: { code: 'INVALID_JSON', message: 'The request body must be valid JSON.' },
    })
    return
  }

  if (
    typeof error === 'object' &&
    error !== null &&
    'type' in error &&
    error.type === 'entity.too.large'
  ) {
    response.status(413).json({
      error: {
        code: 'REQUEST_TOO_LARGE',
        message: 'The application request exceeds the supported size limit.',
      },
    })
    return
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    console.error('Unhandled Prisma API error:', error.code)
    if (error.code === 'P1011') {
      console.error('Prisma TLS diagnostic:', redactConnectionSecrets(error.message))
    }
  } else {
    console.error('Unhandled API error:', error instanceof Error ? error.name : 'UnknownError')
  }
  response.status(500).json({
    error: { code: 'INTERNAL_SERVER_ERROR', message: 'An unexpected error occurred.' },
  })
}