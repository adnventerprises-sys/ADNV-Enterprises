import { Router } from 'express'
import { UserRole } from '../generated/prisma/enums.js'
import { getAdminReports } from '../controllers/adminReports.controller.js'
import { authenticate } from '../middlewares/authenticate.js'
import { authorize } from '../middlewares/authorize.js'
import { validate } from '../middlewares/validate.js'
import { adminReportQuerySchema } from '../validators/adminReports.validator.js'

export const adminReportsRouter = Router()

adminReportsRouter.use(authenticate, authorize(UserRole.ADMIN))
adminReportsRouter.get('/', validate(adminReportQuerySchema, 'query'), getAdminReports)
