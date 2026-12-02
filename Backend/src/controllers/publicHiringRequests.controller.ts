import type { RequestHandler } from 'express'
import type { ParamsDictionary } from 'express-serve-static-core'
import { createPublicHiringRequest as savePublicHiringRequest } from '../services/publicHiringRequests.service.js'
import type { CreatePublicHiringRequestInput } from '../validators/publicHiringRequests.validator.js'
import type { EmailDeliveryStatus } from '../services/smtpEmail.service.js'

export const createPublicHiringRequest: RequestHandler<
  ParamsDictionary,
  {
    data: {
      id: string
      status: string
      emailNotifications: {
        admin: EmailDeliveryStatus
        submitter: EmailDeliveryStatus
      }
    }
  },
  CreatePublicHiringRequestInput
> = async (request, response, next) => {
  try {
    response.status(201).json({ data: await savePublicHiringRequest(request.body) })
  } catch (error) {
    next(error)
  }
}
