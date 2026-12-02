import { Router } from 'express'
import { UserRole } from '../generated/prisma/enums.js'
import {
  createEmployerJob,
  listEmployerJobs,
} from '../controllers/employerJobs.controller.js'
import { authenticate } from '../middlewares/authenticate.js'
import { authorize } from '../middlewares/authorize.js'
import { validate } from '../middlewares/validate.js'
import { createEmployerJobSchema } from '../validators/adminJobs.validator.js'

export const employerJobsRouter = Router()

employerJobsRouter.use(authenticate, authorize(UserRole.EMPLOYER))
employerJobsRouter.get('/', listEmployerJobs)
employerJobsRouter.post('/', validate(createEmployerJobSchema), createEmployerJob)
