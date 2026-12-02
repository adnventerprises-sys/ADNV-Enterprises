import type { RequestHandler } from 'express'
import { loginCandidate } from '../services/candidateAuth.service.js'

export const candidateLogin: RequestHandler = async (request, response, next) => {
  try {
    response.status(200).json({ data: await loginCandidate(request.body) })
  } catch (error) {
    next(error)
  }
}
