import { Router } from 'express'
import { UserRole } from '../generated/prisma/enums.js'
import { getAdminDashboard } from '../controllers/adminDashboard.controller.js'
import { authenticate } from '../middlewares/authenticate.js'
import { authorize } from '../middlewares/authorize.js'

export const adminDashboardRouter = Router()

adminDashboardRouter.use(authenticate, authorize(UserRole.ADMIN))
adminDashboardRouter.get('/', getAdminDashboard)
