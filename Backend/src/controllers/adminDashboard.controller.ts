import type { RequestHandler } from 'express'
import type { ParamsDictionary } from 'express-serve-static-core'
import { getAdminDashboard as loadAdminDashboard } from '../services/adminDashboard.service.js'
import type {
  AdminDashboardData,
  DataResponse,
} from '../types/adminDashboard.types.js'

export const getAdminDashboard: RequestHandler<
  ParamsDictionary,
  DataResponse<AdminDashboardData>
> = async (_request, response, next) => {
  try {
    response.status(200).json({ data: await loadAdminDashboard() })
  } catch (error) {
    next(error)
  }
}
