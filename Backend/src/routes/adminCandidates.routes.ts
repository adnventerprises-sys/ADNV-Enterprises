import { Router } from 'express'
import { UserRole } from '../generated/prisma/enums.js'
import {
  candidateStatistics,
  getCandidate,
  listCandidates,
  updateCandidateStatus,
} from '../controllers/adminCandidates.controller.js'
import { authenticate } from '../middlewares/authenticate.js'
import { authorize } from '../middlewares/authorize.js'
import { validate } from '../middlewares/validate.js'
import {
  candidateIdSchema,
  candidateListQuerySchema,
  candidateStatusSchema,
} from '../validators/adminCandidates.validator.js'

export const adminCandidatesRouter = Router()

adminCandidatesRouter.use(authenticate, authorize(UserRole.ADMIN))
adminCandidatesRouter.get('/stats', candidateStatistics)
adminCandidatesRouter.get(
  '/',
  validate(candidateListQuerySchema, 'query'),
  listCandidates,
)
adminCandidatesRouter.get(
  '/:id',
  validate(candidateIdSchema, 'params'),
  getCandidate,
)
adminCandidatesRouter.patch(
  '/:id/status',
  validate(candidateIdSchema, 'params'),
  validate(candidateStatusSchema),
  updateCandidateStatus,
)
