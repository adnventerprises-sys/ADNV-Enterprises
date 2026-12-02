import type { RequestHandler } from 'express'
import type { ParamsDictionary } from 'express-serve-static-core'
import { registerCandidate } from '../services/publicCandidates.service.js'
import type { CandidateRegistrationInput } from '../validators/publicCandidates.validator.js'

export const createCandidateRegistration: RequestHandler<
  ParamsDictionary,
  { data: { fullName: string; status: 'PENDING_VERIFICATION' } },
  CandidateRegistrationInput
> = async (request, response, next) => {
  try {
    response.status(201).json({ data: await registerCandidate(request.body) })
  } catch (error) {
    next(error)
  }
}
