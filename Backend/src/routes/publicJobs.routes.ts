import { Router } from 'express'
import {
  getPublicJob,
  listPublicJobs,
  submitPublicApplication,
} from '../controllers/publicJobs.controller.js'
import { validate } from '../middlewares/validate.js'
import {
  publicApplicationSchema,
  publicJobIdSchema,
} from '../validators/publicJobs.validator.js'
import { optionalAuthenticate } from '../middlewares/authenticate.js'

export const publicJobsRouter = Router()

publicJobsRouter.get('/', listPublicJobs)
publicJobsRouter.get('/:id', validate(publicJobIdSchema, 'params'), getPublicJob)
publicJobsRouter.post(
  '/:id/applications',
  optionalAuthenticate,
  validate(publicJobIdSchema, 'params'),
  validate(publicApplicationSchema),
  submitPublicApplication,
)
