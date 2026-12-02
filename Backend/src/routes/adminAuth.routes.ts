import { Router } from 'express'
import { login } from '../controllers/adminAuth.controller.js'
import { validate } from '../middlewares/validate.js'
import { adminLoginSchema } from '../validators/adminAuth.validator.js'

export const adminAuthRouter = Router()

adminAuthRouter.post('/login', validate(adminLoginSchema), login)