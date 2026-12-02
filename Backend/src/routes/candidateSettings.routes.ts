import { Router } from 'express'
import { UserRole } from '../generated/prisma/enums.js'
import {
  getCandidateSettings,
  updateCandidateSettings,
} from '../controllers/candidatePortal.controller.js'
import { authenticate } from '../middlewares/authenticate.js'
import { authorize } from '../middlewares/authorize.js'
import { validate } from '../middlewares/validate.js'
import { candidateSettingsUpdateSchema } from '../validators/candidatePortal.validator.js'

export const candidateSettingsRouter = Router()

candidateSettingsRouter.use(authenticate, authorize(UserRole.CANDIDATE))
candidateSettingsRouter.get('/', getCandidateSettings)
candidateSettingsRouter.put(
  '/',
  validate(candidateSettingsUpdateSchema),
  updateCandidateSettings,
)
