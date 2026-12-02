import { Router } from 'express'
import { createPublicHiringRequest } from '../controllers/publicHiringRequests.controller.js'
import { validate } from '../middlewares/validate.js'
import { createPublicHiringRequestSchema } from '../validators/publicHiringRequests.validator.js'

export const publicHiringRequestsRouter = Router()

publicHiringRequestsRouter.post(
  '/',
  validate(createPublicHiringRequestSchema),
  createPublicHiringRequest,
)
