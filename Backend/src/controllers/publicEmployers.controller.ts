import type { RequestHandler } from 'express'
import type { ParamsDictionary } from 'express-serve-static-core'
import { registerEmployer } from '../services/publicEmployers.service.js'
import type { EmployerRegistrationInput } from '../validators/publicEmployers.validator.js'

export const createEmployerRegistration: RequestHandler<
  ParamsDictionary,
  { data: { companyName: string; status: 'PENDING_VERIFICATION' } },
  EmployerRegistrationInput
> = async (request, response, next) => {
  try {
    response.status(201).json({ data: await registerEmployer(request.body) })
  } catch (error) {
    next(error)
  }
}
