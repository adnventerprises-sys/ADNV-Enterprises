import type { RequestHandler } from 'express'
import type { ParamsDictionary } from 'express-serve-static-core'
import {
  getApplicationById as getApplicationRecord,
  getApplicationResume as getApplicationResumeRecord,
  getApplicationStatistics,
  listApplications as listApplicationRecords,
  updateApplicationStatus as updateApplicationStatusRecord,
} from '../services/adminApplications.service.js'
import type {
  ApplicationListQuery,
  ApplicationStatusInput,
} from '../validators/adminApplications.validator.js'
import type {
  AdminApplicationResponse,
  AdminApplicationStatistics,
  AdminApplicationStatusUpdateResponse,
} from '../types/adminApplications.types.js'

type IdParams = { id: string }

export const listApplications: RequestHandler<
  ParamsDictionary,
  { data: { applications: AdminApplicationResponse[]; total: number } },
  unknown,
  ApplicationListQuery
> = async (request, response, next) => {
  try {
    response.status(200).json({ data: await listApplicationRecords(request.query) })
  } catch (error) {
    next(error)
  }
}

export const applicationStatistics: RequestHandler<
  ParamsDictionary,
  { data: AdminApplicationStatistics }
> = async (_request, response, next) => {
  try {
    response.status(200).json({ data: await getApplicationStatistics() })
  } catch (error) {
    next(error)
  }
}

export const getApplication: RequestHandler<
  IdParams,
  { data: AdminApplicationResponse }
> = async (request, response, next) => {
  try {
    response.status(200).json({ data: await getApplicationRecord(request.params.id) })
  } catch (error) {
    next(error)
  }
}

export const updateApplicationStatus: RequestHandler<
  IdParams,
  { data: AdminApplicationStatusUpdateResponse },
  ApplicationStatusInput
> = async (request, response, next) => {
  try {
    response.status(200).json({
      data: await updateApplicationStatusRecord(request.params.id, request.body),
    })
  } catch (error) {
    next(error)
  }
}

export const downloadApplicationResume: RequestHandler<IdParams> = async (
  request,
  response,
  next,
) => {
  try {
    const resume = await getApplicationResumeRecord(request.params.id)
    response.setHeader(
      'Content-Disposition',
      `attachment; filename*=UTF-8''${encodeURIComponent(resume.fileName)}`,
    )
    response.setHeader('Content-Type', resume.contentType)
    response.setHeader('Cache-Control', 'private, no-store')
    response.setHeader('X-Content-Type-Options', 'nosniff')
    response.status(200).send(resume.content)
  } catch (error) {
    next(error)
  }
}
