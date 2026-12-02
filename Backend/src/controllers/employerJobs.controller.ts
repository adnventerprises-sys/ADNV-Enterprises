import type { RequestHandler } from 'express'
import type { ParamsDictionary } from 'express-serve-static-core'
import {
  createEmployerJob as createEmployerJobRecord,
  listEmployerJobs as listEmployerJobRecords,
} from '../services/employerJobs.service.js'
import type { AdminJobRecord, DataResponse } from '../types/adminJobs.types.js'
import type { CreateEmployerJobInput } from '../validators/adminJobs.validator.js'
import { HttpError } from '../utils/http-error.js'

function authenticatedUserId(request: Express.Request): string {
  if (!request.user) {
    throw new HttpError(401, 'AUTHENTICATION_REQUIRED', 'Authentication is required.')
  }
  return request.user.id
}

export const listEmployerJobs: RequestHandler<
  ParamsDictionary,
  DataResponse<AdminJobRecord[]>
> = async (request, response, next) => {
  try {
    response.status(200).json({
      data: await listEmployerJobRecords(authenticatedUserId(request)),
    })
  } catch (error) {
    next(error)
  }
}

export const createEmployerJob: RequestHandler<
  ParamsDictionary,
  DataResponse<AdminJobRecord>,
  CreateEmployerJobInput
> = async (request, response, next) => {
  try {
    response.status(201).json({
      data: await createEmployerJobRecord(authenticatedUserId(request), request.body),
    })
  } catch (error) {
    next(error)
  }
}
