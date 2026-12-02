import { Router } from 'express'
import { UserRole } from '../generated/prisma/enums.js'
import {
  applicationStatistics,
  downloadApplicationResume,
  getApplication,
  listApplications,
  updateApplicationStatus,
} from '../controllers/adminApplications.controller.js'
import { authenticate } from '../middlewares/authenticate.js'
import { authorize } from '../middlewares/authorize.js'
import { validate } from '../middlewares/validate.js'
import {
  applicationIdSchema,
  applicationListQuerySchema,
  applicationStatusSchema,
} from '../validators/adminApplications.validator.js'

export const adminApplicationsRouter = Router()

adminApplicationsRouter.use(authenticate, authorize(UserRole.ADMIN))
adminApplicationsRouter.get(
  '/stats',
  applicationStatistics,
)
adminApplicationsRouter.get(
  '/',
  validate(applicationListQuerySchema, 'query'),
  listApplications,
)
adminApplicationsRouter.get(
  '/:id',
  validate(applicationIdSchema, 'params'),
  getApplication,
)
adminApplicationsRouter.get(
  '/:id/resume',
  validate(applicationIdSchema, 'params'),
  downloadApplicationResume,
)
adminApplicationsRouter.patch(
  '/:id/status',
  validate(applicationIdSchema, 'params'),
  validate(applicationStatusSchema),
  updateApplicationStatus,
)
