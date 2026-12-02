import { Router } from 'express'
import { UserRole } from '../generated/prisma/enums.js'
import {
  adminEnquiryStatistics,
  getAdminEnquiry,
  listAdminEnquiries,
  updateAdminEnquiry,
} from '../controllers/adminEnquiries.controller.js'
import { authenticate } from '../middlewares/authenticate.js'
import { authorize } from '../middlewares/authorize.js'
import { validate } from '../middlewares/validate.js'
import {
  adminEnquiryListQuerySchema,
  enquiryIdSchema,
  updateEnquirySchema,
} from '../validators/enquiries.validator.js'

export const adminEnquiriesRouter = Router()

adminEnquiriesRouter.use(authenticate, authorize(UserRole.ADMIN))
adminEnquiriesRouter.get('/stats', adminEnquiryStatistics)
adminEnquiriesRouter.get(
  '/',
  validate(adminEnquiryListQuerySchema, 'query'),
  listAdminEnquiries,
)
adminEnquiriesRouter.get(
  '/:id',
  validate(enquiryIdSchema, 'params'),
  getAdminEnquiry,
)
adminEnquiriesRouter.patch(
  '/:id',
  validate(enquiryIdSchema, 'params'),
  validate(updateEnquirySchema),
  updateAdminEnquiry,
)
