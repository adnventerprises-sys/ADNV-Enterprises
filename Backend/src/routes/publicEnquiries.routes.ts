import { Router } from 'express'
import { createPublicEnquiry } from '../controllers/publicEnquiries.controller.js'
import { validate } from '../middlewares/validate.js'
import { createPublicEnquirySchema } from '../validators/enquiries.validator.js'

export const publicEnquiriesRouter = Router()

publicEnquiriesRouter.post(
  '/',
  validate(createPublicEnquirySchema),
  createPublicEnquiry,
)
