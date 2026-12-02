import type { RequestHandler } from 'express'
import { loginEmployer } from '../services/employerAuth.service.js'

export const employerLogin: RequestHandler = async (request, response, next) => {
  try {
    response.status(200).json({ data: await loginEmployer(request.body) })
  } catch (error) {
    next(error)
  }
}
