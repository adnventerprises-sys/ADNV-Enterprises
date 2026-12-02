import { Router } from 'express'
import { UserRole } from '../generated/prisma/enums.js'
import {
  addCandidateSavedJob,
  deleteCandidateSavedJob,
  listCandidateSavedJobs,
} from '../controllers/candidateSavedJobs.controller.js'
import { authenticate } from '../middlewares/authenticate.js'
import { authorize } from '../middlewares/authorize.js'
import { validate } from '../middlewares/validate.js'
import { publicJobIdSchema } from '../validators/publicJobs.validator.js'

export const candidateSavedJobsRouter = Router()

candidateSavedJobsRouter.use(authenticate, authorize(UserRole.CANDIDATE))
candidateSavedJobsRouter.get('/', listCandidateSavedJobs)
candidateSavedJobsRouter.post(
  '/:id',
  validate(publicJobIdSchema, 'params'),
  addCandidateSavedJob,
)
candidateSavedJobsRouter.delete(
  '/:id',
  validate(publicJobIdSchema, 'params'),
  deleteCandidateSavedJob,
)
