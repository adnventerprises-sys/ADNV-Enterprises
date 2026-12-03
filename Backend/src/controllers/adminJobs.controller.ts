import type { RequestHandler } from 'express'
import type { ParamsDictionary } from 'express-serve-static-core'
import {
  createAdminJob,
  getAdminJob,
  getAdminJobStatistics,
  getAdminJobEmployers,
  getAdminJobs,
  updateAdminJob,
  setAdminJobStatus,
} from '../services/adminJobs.service.js'
import type {
  CreateJobInput,
  EmployerOptionQuery,
  JobListQuery,
  JobStatusUpdateInput,
  UpdateJobInput,
} from '../validators/adminJobs.validator.js'
import type {
  AdminJobDetails,
  AdminEmployerOption,
  AdminJobRecord,
  AdminJobStatistics,
  DataResponse,
} from '../types/adminJobs.types.js'

type IdParams = { id: string }

export const listJobs: RequestHandler<
  ParamsDictionary,
  DataResponse<AdminJobRecord[]>,
  unknown,
  JobListQuery
> = async (request, response, next) => {
  try {
    response.status(200).json({ data: await getAdminJobs(request.query) })
  } catch (error) {
    next(error)
  }
}

export const getJob: RequestHandler<
  IdParams,
  DataResponse<AdminJobDetails>
> = async (request, response, next) => {
  try {
    response.status(200).json({ data: await getAdminJob(request.params.id) })
  } catch (error) {
    next(error)
  }
}

export const jobStatistics: RequestHandler<
  ParamsDictionary,
  DataResponse<AdminJobStatistics>
> = async (_request, response, next) => {
  try {
    response.status(200).json({ data: await getAdminJobStatistics() })
  } catch (error) {
    next(error)
  }
}

export const listEmployers: RequestHandler<
  ParamsDictionary,
  DataResponse<AdminEmployerOption[]>,
  unknown,
  EmployerOptionQuery
> = async (request, response, next) => {
  try {
    response.status(200).json({ data: await getAdminJobEmployers(request.query) })
  } catch (error) {
    next(error)
  }
}

export const createJob: RequestHandler<
  ParamsDictionary,
  DataResponse<AdminJobRecord>,
  CreateJobInput
> = async (request, response, next) => {
  try {
    response.status(201).json({ data: await createAdminJob(request.body) })
  } catch (error) {
    next(error)
  }
}

export const editJob: RequestHandler<
  IdParams,
  DataResponse<AdminJobRecord>,
  UpdateJobInput
> = async (request, response, next) => {
  try {
    response.status(200).json({
      data: await updateAdminJob(request.params.id, request.body),
    })
  } catch (error) {
    next(error)
  }
}

export const updateJobStatus: RequestHandler<
  IdParams,
  DataResponse<AdminJobRecord>,
  JobStatusUpdateInput
> = async (request, response, next) => {
  try {
    response.status(200).json({
      data: await setAdminJobStatus(request.params.id, request.body.status),
    })
  } catch (error) {
    next(error)
  }
}