import type { RequestHandler } from 'express'
import type { ParamsDictionary } from 'express-serve-static-core'
import {
  createPublicApplication,
  getPublicJob as getPublicJobRecord,
  listPublicJobs as listPublicJobRecords,
} from '../services/publicJobs.service.js'
import type {
  PublicApplicationInput,
  PublicJobListResponse,
  PublicJobRecord,
} from '../types/publicJobs.types.js'
import { publicJobListQuerySchema } from '../validators/publicJobs.validator.js'
import { HttpError } from '../utils/http-error.js'
import { UserRole } from '../generated/prisma/enums.js'
import type { EmailDeliveryStatus } from '../services/applicationEmail.service.js'

type IdParams = { id: string }

export const listPublicJobs: RequestHandler<
  ParamsDictionary,
  { data: PublicJobListResponse }
> = async (request, response, next) => {
  try {
    const parsedQuery = publicJobListQuerySchema.safeParse(request.query)
    if (!parsedQuery.success) {
      const message = parsedQuery.error.issues
        .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
        .join('; ')
      next(new HttpError(400, 'VALIDATION_ERROR', message, parsedQuery.error.issues))
      return
    }
    response.status(200).json({ data: await listPublicJobRecords(parsedQuery.data) })
  } catch (error) {
    next(error)
  }
}

export const getPublicJob: RequestHandler<IdParams, { data: PublicJobRecord }> = async (
  request,
  response,
  next,
) => {
  try {
    response.status(200).json({ data: await getPublicJobRecord(request.params.id) })
  } catch (error) {
    next(error)
  }
}

export const submitPublicApplication: RequestHandler<
  IdParams,
  {
    data: {
      id: string
      status: 'NEW'
      emailNotifications: {
        admin: EmailDeliveryStatus
        employer: EmailDeliveryStatus
        candidate: EmailDeliveryStatus
      }
    }
  },
  PublicApplicationInput
> = async (request, response, next) => {
  try {
    if (request.user && request.user.role !== UserRole.CANDIDATE) {
      throw new HttpError(
        403,
        'CANDIDATE_ACCOUNT_REQUIRED',
        'Sign in with a candidate account to link this application to your profile.',
      )
    }
    response.status(201).json({
      data: await createPublicApplication(
        request.params.id,
        request.body,
        request.user?.id,
      ),
    })
  } catch (error) {
    next(error)
  }
}
