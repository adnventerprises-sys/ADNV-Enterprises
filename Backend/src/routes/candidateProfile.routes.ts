import { Router } from 'express'
import { UserRole } from '../generated/prisma/enums.js'
import {
  getCandidateProfile,
  updateCandidateProfile,
} from '../controllers/candidatePortal.controller.js'
import { authenticate } from '../middlewares/authenticate.js'
import { authorize } from '../middlewares/authorize.js'
import { validate } from '../middlewares/validate.js'
import { candidateProfileUpdateSchema } from '../validators/candidatePortal.validator.js'

export const candidateProfileRouter = Router()

candidateProfileRouter.use(authenticate, authorize(UserRole.CANDIDATE))
candidateProfileRouter.get('/', getCandidateProfile)
candidateProfileRouter.put(
  '/',
  validate(candidateProfileUpdateSchema),
  updateCandidateProfile,
)
