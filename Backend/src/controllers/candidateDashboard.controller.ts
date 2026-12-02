import type { RequestHandler } from 'express'
import { getCandidateDashboard as getCandidateDashboardSummary } from '../services/candidateDashboard.service.js'
import { HttpError } from '../utils/http-error.js'

export const getCandidateDashboard: RequestHandler = async (request, response, next) => {
  try {
    if (!request.user) {
      throw new HttpError(401, 'AUTHENTICATION_REQUIRED', 'Authentication is required.')
    }
    response.status(200).json({
      data: await getCandidateDashboardSummary(request.user.id),
    })
  } catch (error) {
    next(error)
  }
}
