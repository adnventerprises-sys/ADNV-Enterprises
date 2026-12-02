import { Router } from 'express'
import { UserRole } from '../generated/prisma/enums.js'
import {
  adminRequirementStatistics,
  getAdminRequirement,
  listAdminRequirements,
  updateAdminRequirementStatus,
} from '../controllers/adminRequirements.controller.js'
import { authenticate } from '../middlewares/authenticate.js'
import { authorize } from '../middlewares/authorize.js'
import { validate } from '../middlewares/validate.js'
import {
  requirementIdSchema,
  requirementListQuerySchema,
  requirementStatusUpdateSchema,
} from '../validators/employerRequirements.validator.js'

export const adminRequirementsRouter = Router()

adminRequirementsRouter.use(authenticate, authorize(UserRole.ADMIN))
adminRequirementsRouter.get('/stats', adminRequirementStatistics)
adminRequirementsRouter.get(
  '/',
  validate(requirementListQuerySchema, 'query'),
  listAdminRequirements,
)
adminRequirementsRouter.get(
  '/:id',
  validate(requirementIdSchema, 'params'),
  getAdminRequirement,
)
adminRequirementsRouter.patch(
  '/:id/status',
  validate(requirementIdSchema, 'params'),
  validate(requirementStatusUpdateSchema),
  updateAdminRequirementStatus,
)
