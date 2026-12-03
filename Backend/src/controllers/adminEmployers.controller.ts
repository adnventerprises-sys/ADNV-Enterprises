import type { RequestHandler } from 'express'
import type { ParamsDictionary } from 'express-serve-static-core'
import {
  createAdminEmployer,
  getAdminEmployerStatistics,
  getAdminEmployers,
  updateAdminEmployerStatus,
} from '../services/adminEmployers.service.js'
import type {
  AdminEmployerRecord,
  AdminEmployerStatistics,
  DataResponse,
} from '../types/adminEmployers.types.js'
import type {
  CreateAdminEmployerInput,
  EmployerStatusUpdateInput,
} from '../validators/adminEmployers.validator.js'

type IdParams = { id: string }

export const listEmployers: RequestHandler<
  ParamsDictionary,
  DataResponse<AdminEmployerRecord[]>
> = async (_request, response, next) => {
  try {
    response.status(200).json({ data: await getAdminEmployers() })
  } catch (error) {
    next(error)
  }
}

export const employerStatistics: RequestHandler<
  ParamsDictionary,
  DataResponse<AdminEmployerStatistics>
> = async (_request, response, next) => {
  try {
    response.status(200).json({ data: await getAdminEmployerStatistics() })
  } catch (error) {
    next(error)
  }
}

export const updateEmployerStatus: RequestHandler<
  IdParams,
  DataResponse<AdminEmployerRecord>,
  EmployerStatusUpdateInput
> = async (request, response, next) => {
  try {
    response.status(200).json({
      data: await updateAdminEmployerStatus(request.params.id, request.body.status),
    })
  } catch (error) {
    next(error)
  }
}

export const createEmployer: RequestHandler<
  ParamsDictionary,
  DataResponse<AdminEmployerRecord>,
  CreateAdminEmployerInput
> = async (request, response, next) => {
  try {
    response.status(201).json({
      data: await createAdminEmployer(request.body),
    })
  } catch (error) {
    next(error)
  }
}
