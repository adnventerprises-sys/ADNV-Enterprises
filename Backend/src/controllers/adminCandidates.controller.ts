import type { RequestHandler } from 'express'
import type { ParamsDictionary } from 'express-serve-static-core'
import {
  getAdminCandidate as getCandidateRecord,
  getAdminCandidateStatistics,
  listAdminCandidates,
  updateAdminCandidateStatus as updateCandidateStatusRecord,
} from '../services/adminCandidates.service.js'
import type {
  AdminCandidateRecord,
  AdminCandidateStatistics,
  DataResponse,
} from '../types/adminCandidates.types.js'
import type {
  CandidateListQuery,
  CandidateStatusInput,
} from '../validators/adminCandidates.validator.js'

type IdParams = { id: string }

export const listCandidates: RequestHandler<
  ParamsDictionary,
  DataResponse<{ candidates: AdminCandidateRecord[]; total: number }>,
  unknown,
  CandidateListQuery
> = async (request, response, next) => {
  try {
    response.status(200).json({ data: await listAdminCandidates(request.query) })
  } catch (error) {
    next(error)
  }
}

export const candidateStatistics: RequestHandler<
  ParamsDictionary,
  DataResponse<AdminCandidateStatistics>
> = async (_request, response, next) => {
  try {
    response.status(200).json({ data: await getAdminCandidateStatistics() })
  } catch (error) {
    next(error)
  }
}

export const getCandidate: RequestHandler<
  IdParams,
  DataResponse<AdminCandidateRecord>
> = async (request, response, next) => {
  try {
    response.status(200).json({ data: await getCandidateRecord(request.params.id) })
  } catch (error) {
    next(error)
  }
}

export const updateCandidateStatus: RequestHandler<
  IdParams,
  DataResponse<AdminCandidateRecord>,
  CandidateStatusInput
> = async (request, response, next) => {
  try {
    response.status(200).json({
      data: await updateCandidateStatusRecord(request.params.id, request.body),
    })
  } catch (error) {
    next(error)
  }
}
