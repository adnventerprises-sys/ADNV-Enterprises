import { Router } from 'express'
import { candidateLogin } from '../controllers/candidateAuth.controller.js'
import { employerLogin } from '../controllers/employerAuth.controller.js'
import { validate } from '../middlewares/validate.js'
import { candidateLoginSchema } from '../validators/candidateAuth.validator.js'

export const publicAuthRouter = Router()

publicAuthRouter.post(
  '/candidate/login',
  validate(candidateLoginSchema),
  candidateLogin,
)
publicAuthRouter.post(
  '/employer/login',
  validate(candidateLoginSchema),
  employerLogin,
)
