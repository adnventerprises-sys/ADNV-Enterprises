import { Router } from 'express'
import { UserRole } from '../generated/prisma/enums.js'
import { getCandidateDashboard } from '../controllers/candidateDashboard.controller.js'
import { authenticate } from '../middlewares/authenticate.js'
import { authorize } from '../middlewares/authorize.js'

export const candidateDashboardRouter = Router()

candidateDashboardRouter.use(authenticate, authorize(UserRole.CANDIDATE))
candidateDashboardRouter.get('/', getCandidateDashboard)
