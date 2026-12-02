import { Router } from 'express'
import { UserRole } from '../generated/prisma/enums.js'
import { listCandidateApplications } from '../controllers/candidatePortal.controller.js'
import { authenticate } from '../middlewares/authenticate.js'
import { authorize } from '../middlewares/authorize.js'

export const candidateApplicationsRouter = Router()

candidateApplicationsRouter.use(authenticate, authorize(UserRole.CANDIDATE))
candidateApplicationsRouter.get('/', listCandidateApplications)
