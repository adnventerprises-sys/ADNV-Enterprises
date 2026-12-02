import type { RequestHandler } from 'express'
import type { ParamsDictionary } from 'express-serve-static-core'
import {
  listCandidateSavedJobs as listSavedJobs,
  removeCandidateSavedJob,
  saveCandidateJob,
} from '../services/candidateSavedJobs.service.js'
import { HttpError } from '../utils/http-error.js'

type IdParams = { id: string }

function authenticatedUserId(request: Express.Request): string {
  if (!request.user) {
    throw new HttpError(401, 'AUTHENTICATION_REQUIRED', 'Authentication is required.')
  }
  return request.user.id
}

export const listCandidateSavedJobs: RequestHandler<
  ParamsDictionary,
  { data: string[] }
> = async (request, response, next) => {
  try {
    response.status(200).json({ data: await listSavedJobs(authenticatedUserId(request)) })
  } catch (error) {
    next(error)
  }
}

export const addCandidateSavedJob: RequestHandler<
  IdParams,
  { data: { saved: true } }
> = async (request, response, next) => {
  try {
    await saveCandidateJob(authenticatedUserId(request), request.params.id)
    response.status(201).json({ data: { saved: true } })
  } catch (error) {
    next(error)
  }
}

export const deleteCandidateSavedJob: RequestHandler<
  IdParams,
  { data: { removed: true } }
> = async (request, response, next) => {
  try {
    await removeCandidateSavedJob(authenticatedUserId(request), request.params.id)
    response.status(200).json({ data: { removed: true } })
  } catch (error) {
    next(error)
  }
}
