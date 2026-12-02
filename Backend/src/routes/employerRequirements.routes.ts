import { Router } from 'express'
import { UserRole } from '../generated/prisma/enums.js'
import {
  createEmployerRequirement,
  employerRequirementContext,
  listEmployerRequirements,
} from '../controllers/employerRequirements.controller.js'
import { authenticate } from '../middlewares/authenticate.js'
import { authorize } from '../middlewares/authorize.js'
import { validate } from '../middlewares/validate.js'
import { createEmployerRequirementSchema } from '../validators/employerRequirements.validator.js'

export const employerRequirementsRouter = Router()

employerRequirementsRouter.use(authenticate, authorize(UserRole.EMPLOYER))
employerRequirementsRouter.get('/context', employerRequirementContext)
employerRequirementsRouter.get('/', listEmployerRequirements)
employerRequirementsRouter.post(
  '/',
  validate(createEmployerRequirementSchema),
  createEmployerRequirement,
)
