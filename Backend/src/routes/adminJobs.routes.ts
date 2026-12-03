import { Router } from 'express'
import { UserRole } from '../generated/prisma/enums.js'
import {
  createJob,
  editJob,
  getJob,
  jobStatistics,
  listEmployers,
  listJobs,
  updateJobStatus,
} from '../controllers/adminJobs.controller.js'
import { authenticate } from '../middlewares/authenticate.js'
import { authorize } from '../middlewares/authorize.js'
import { validate } from '../middlewares/validate.js'
import {
  createJobSchema,
  employerOptionQuerySchema,
  jobIdSchema,
  jobListQuerySchema,
  jobStatusUpdateSchema,
  updateJobSchema,
} from '../validators/adminJobs.validator.js'

export const adminJobsRouter = Router()

adminJobsRouter.use(authenticate, authorize(UserRole.ADMIN))
adminJobsRouter.get('/stats', jobStatistics)
adminJobsRouter.get('/employers', validate(employerOptionQuerySchema, 'query'), listEmployers)
adminJobsRouter.get('/', validate(jobListQuerySchema, 'query'), listJobs)
adminJobsRouter.post('/', validate(createJobSchema), createJob)
adminJobsRouter.get('/:id', validate(jobIdSchema, 'params'), getJob)
adminJobsRouter.put(
  '/:id',
  validate(jobIdSchema, 'params'),
  validate(updateJobSchema),
  editJob,
)
adminJobsRouter.patch(
  '/:id/status',
  validate(jobIdSchema, 'params'),
  validate(jobStatusUpdateSchema),
  updateJobStatus,
)