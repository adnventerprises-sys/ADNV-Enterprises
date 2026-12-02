import { Router } from 'express'
import { UserRole } from '../generated/prisma/enums.js'
import {
  createService,
  deleteService,
  getService,
  listServices,
  serviceStatistics,
  updateService,
  updateServiceStatus,
} from '../controllers/service.controller.js'
import { authenticate } from '../middlewares/authenticate.js'
import { authorize } from '../middlewares/authorize.js'
import { validate } from '../middlewares/validate.js'
import {
  createServiceSchema,
  serviceIdSchema,
  serviceListQuerySchema,
  serviceStatusUpdateSchema,
  updateServiceSchema,
} from '../validators/service.validator.js'

export const serviceRouter = Router()

serviceRouter.use(authenticate, authorize(UserRole.ADMIN))
serviceRouter.get('/stats', serviceStatistics)
serviceRouter.get('/', validate(serviceListQuerySchema, 'query'), listServices)
serviceRouter.get('/:id', validate(serviceIdSchema, 'params'), getService)
serviceRouter.post('/', validate(createServiceSchema), createService)
serviceRouter.put(
  '/:id',
  validate(serviceIdSchema, 'params'),
  validate(updateServiceSchema),
  updateService,
)
serviceRouter.patch(
  '/:id/status',
  validate(serviceIdSchema, 'params'),
  validate(serviceStatusUpdateSchema),
  updateServiceStatus,
)
serviceRouter.delete('/:id', validate(serviceIdSchema, 'params'), deleteService)
