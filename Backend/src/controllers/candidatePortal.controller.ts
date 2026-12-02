import type { RequestHandler } from 'express'
import {
  getCandidateProfile as readCandidateProfile,
  updateCandidateProfile as saveCandidateProfile,
} from '../services/candidateProfile.service.js'
import {
  getCandidateSettings as readCandidateSettings,
  updateCandidateSettings as saveCandidateSettings,
} from '../services/candidateSettings.service.js'
import { listCandidateApplications as readCandidateApplications } from '../services/candidateApplications.service.js'
import { candidateApplicationListQuerySchema } from '../validators/candidatePortal.validator.js'
import { HttpError } from '../utils/http-error.js'

function getUserId(request: Express.Request): string {
  if (!request.user) {
    throw new HttpError(401, 'AUTHENTICATION_REQUIRED', 'Authentication is required.')
  }
  return request.user.id
}

export const getCandidateProfile: RequestHandler = async (request, response, next) => {
  try {
    response.status(200).json({ data: await readCandidateProfile(getUserId(request)) })
  } catch (error) {
    next(error)
  }
}

export const updateCandidateProfile: RequestHandler = async (request, response, next) => {
  try {
    response.status(200).json({
      data: await saveCandidateProfile(getUserId(request), request.body),
    })
  } catch (error) {
    next(error)
  }
}

export const getCandidateSettings: RequestHandler = async (request, response, next) => {
  try {
    response.status(200).json({ data: await readCandidateSettings(getUserId(request)) })
  } catch (error) {
    next(error)
  }
}

export const updateCandidateSettings: RequestHandler = async (request, response, next) => {
  try {
    response.status(200).json({
      data: await saveCandidateSettings(getUserId(request), request.body),
    })
  } catch (error) {
    next(error)
  }
}

export const listCandidateApplications: RequestHandler = async (request, response, next) => {
  try {
    const parsedQuery = candidateApplicationListQuerySchema.safeParse(request.query)
    if (!parsedQuery.success) {
      const message = parsedQuery.error.issues
        .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
        .join('; ')
      throw new HttpError(
        400,
        'VALIDATION_ERROR',
        message,
        parsedQuery.error.issues,
      )
    }
    response.status(200).json({
      data: await readCandidateApplications(getUserId(request), parsedQuery.data.sort),
    })
  } catch (error) {
    next(error)
  }
}
