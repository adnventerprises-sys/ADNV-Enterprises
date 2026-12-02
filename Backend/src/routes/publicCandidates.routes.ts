import { Router } from 'express'
import { createCandidateRegistration } from '../controllers/publicCandidates.controller.js'
import { validate } from '../middlewares/validate.js'
import { candidateRegistrationSchema } from '../validators/publicCandidates.validator.js'

export const publicCandidatesRouter = Router()

publicCandidatesRouter.post(
  '/register',
  validate(candidateRegistrationSchema),
  createCandidateRegistration,
)
