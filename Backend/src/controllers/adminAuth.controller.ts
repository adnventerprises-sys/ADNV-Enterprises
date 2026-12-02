import type { RequestHandler } from 'express'
import { loginAdmin } from '../services/adminAuth.service.js'

export const login: RequestHandler = async (request, response, next) => {
  try {
    const result = await loginAdmin(request.body)
    response.status(200).json({ data: result })
  } catch (error) {
    next(error)
  }
}