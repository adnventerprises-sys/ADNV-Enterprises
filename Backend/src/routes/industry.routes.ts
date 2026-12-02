import { Router } from 'express'
import { UserRole } from '../generated/prisma/enums.js'
import {
  createIndustry,
  deleteIndustry,
  getIndustry,
  industryStatistics,
  listIndustries,
  updateIndustry,
  updateIndustryStatus,
} from '../controllers/industry.controller.js'
import { authenticate } from '../middlewares/authenticate.js'
import { authorize } from '../middlewares/authorize.js'
import { validate } from '../middlewares/validate.js'
import {
  createIndustrySchema,
  industryIdSchema,
  industryListQuerySchema,
  industryStatusUpdateSchema,
  updateIndustrySchema,
} from '../validators/industry.validator.js'

export const industryRouter = Router()

industryRouter.use(authenticate, authorize(UserRole.ADMIN))
industryRouter.get('/stats', industryStatistics)
industryRouter.get('/', validate(industryListQuerySchema, 'query'), listIndustries)
industryRouter.get('/:id', validate(industryIdSchema, 'params'), getIndustry)
industryRouter.post('/', validate(createIndustrySchema), createIndustry)
industryRouter.put(
  '/:id',
  validate(industryIdSchema, 'params'),
  validate(updateIndustrySchema),
  updateIndustry,
)
industryRouter.patch(
  '/:id/status',
  validate(industryIdSchema, 'params'),
  validate(industryStatusUpdateSchema),
  updateIndustryStatus,
)
industryRouter.delete('/:id', validate(industryIdSchema, 'params'), deleteIndustry)
