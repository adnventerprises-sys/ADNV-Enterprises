import type { RequestHandler } from 'express'
import type { ParamsDictionary } from 'express-serve-static-core'
import { getAdminReports as loadAdminReports } from '../services/adminReports.service.js'
import type {
  AdminReportData,
  AdminReportQuery,
  DataResponse,
} from '../types/adminReports.types.js'

export const getAdminReports: RequestHandler<
  ParamsDictionary,
  DataResponse<AdminReportData>,
  unknown,
  AdminReportQuery
> = async (request, response, next) => {
  try {
    response.status(200).json({ data: await loadAdminReports(request.query) })
  } catch (error) {
    next(error)
  }
}
