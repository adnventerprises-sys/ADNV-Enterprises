import { Router } from 'express'
import { createEmployerRegistration } from '../controllers/publicEmployers.controller.js'
import { validate } from '../middlewares/validate.js'
import { employerRegistrationSchema } from '../validators/publicEmployers.validator.js'

export const publicEmployersRouter = Router()

publicEmployersRouter.post(
  '/register',
  validate(employerRegistrationSchema),
  createEmployerRegistration,
)
