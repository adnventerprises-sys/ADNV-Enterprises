import { Router } from 'express'
import { UserRole } from '../generated/prisma/enums.js'
import {
  employerStatistics,
  listEmployers,
  updateEmployerStatus,
} from '../controllers/adminEmployers.controller.js'
import { authenticate } from '../middlewares/authenticate.js'
import { authorize } from '../middlewares/authorize.js'
import { validate } from '../middlewares/validate.js'
import {
  employerIdSchema,
  employerStatusUpdateSchema,
} from '../validators/adminEmployers.validator.js'

export const adminEmployersRouter = Router()

adminEmployersRouter.use(authenticate, authorize(UserRole.ADMIN))
adminEmployersRouter.get('/stats', employerStatistics)
adminEmployersRouter.get('/', listEmployers)
adminEmployersRouter.patch(
  '/:id/status',
  validate(employerIdSchema, 'params'),
  validate(employerStatusUpdateSchema),
  updateEmployerStatus,
)
