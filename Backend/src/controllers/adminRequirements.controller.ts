import type { RequestHandler } from 'express'
import type { ParamsDictionary } from 'express-serve-static-core'
import {
  getAdminRequirement as getRequirement,
  getRequirementStatistics as getStatistics,
  listAdminRequirements as listRequirements,
  updateRequirementStatus as updateStatus,
} from '../services/employerRequirements.service.js'
import type {
  AdminRequirementRecord,
  RequirementDataResponse,
  RequirementStatistics,
} from '../types/adminRequirements.types.js'
import type {
  RequirementListQuery,
} from '../validators/employerRequirements.validator.js'
import { RequirementStatus } from '../generated/prisma/enums.js'

type RequirementIdParams = { id: string }
type RequirementStatusInput = { status: RequirementStatus }

export const adminRequirementStatistics: RequestHandler<
  ParamsDictionary,
  RequirementDataResponse<RequirementStatistics>
> = async (_request, response, next) => {
  try {
    response.status(200).json({ data: await getStatistics() })
  } catch (error) {
    next(error)
  }
}

export const listAdminRequirements: RequestHandler<
  ParamsDictionary,
  RequirementDataResponse<{
    requirements: AdminRequirementRecord[]
    total: number
  }>,
  unknown,
  RequirementListQuery
> = async (request, response, next) => {
  try {
    response.status(200).json({ data: await listRequirements(request.query) })
  } catch (error) {
    next(error)
  }
}

export const getAdminRequirement: RequestHandler<
  RequirementIdParams,
  RequirementDataResponse<AdminRequirementRecord>
> = async (request, response, next) => {
  try {
    response.status(200).json({ data: await getRequirement(request.params.id) })
  } catch (error) {
    next(error)
  }
}

export const updateAdminRequirementStatus: RequestHandler<
  RequirementIdParams,
  RequirementDataResponse<AdminRequirementRecord>,
  RequirementStatusInput
> = async (request, response, next) => {
  try {
    response.status(200).json({
      data: await updateStatus(request.params.id, request.body.status),
    })
  } catch (error) {
    next(error)
  }
}
