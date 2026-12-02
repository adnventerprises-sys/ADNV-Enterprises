import type { RequestHandler } from 'express'
import type { ParamsDictionary } from 'express-serve-static-core'
import {
  createEmployerRequirement as createRequirement,
  getEmployerRequirementContext as getRequirementContext,
  listEmployerRequirements as listRequirements,
} from '../services/employerRequirements.service.js'
import type {
  AdminRequirementRecord,
  EmployerRequirementContext,
  RequirementDataResponse,
} from '../types/adminRequirements.types.js'
import type { CreateEmployerRequirementInput } from '../validators/employerRequirements.validator.js'
import { HttpError } from '../utils/http-error.js'

function authenticatedUserId(request: Express.Request): string {
  if (!request.user) {
    throw new HttpError(401, 'AUTHENTICATION_REQUIRED', 'Authentication is required.')
  }
  return request.user.id
}

export const employerRequirementContext: RequestHandler<
  ParamsDictionary,
  RequirementDataResponse<EmployerRequirementContext>
> = async (request, response, next) => {
  try {
    response.status(200).json({
      data: await getRequirementContext(authenticatedUserId(request)),
    })
  } catch (error) {
    next(error)
  }
}

export const listEmployerRequirements: RequestHandler<
  ParamsDictionary,
  RequirementDataResponse<AdminRequirementRecord[]>
> = async (request, response, next) => {
  try {
    response.status(200).json({
      data: await listRequirements(authenticatedUserId(request)),
    })
  } catch (error) {
    next(error)
  }
}

export const createEmployerRequirement: RequestHandler<
  ParamsDictionary,
  RequirementDataResponse<AdminRequirementRecord>,
  CreateEmployerRequirementInput
> = async (request, response, next) => {
  try {
    response.status(201).json({
      data: await createRequirement(
        authenticatedUserId(request),
        request.body,
      ),
    })
  } catch (error) {
    next(error)
  }
}
