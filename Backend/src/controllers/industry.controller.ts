import type { RequestHandler } from 'express'
import type { ParamsDictionary } from 'express-serve-static-core'
import {
  createIndustry as createIndustryRecord,
  deleteIndustry as deleteIndustryRecord,
  getIndustries as getIndustryRecords,
  getIndustryById as getIndustryRecord,
  getIndustryStatistics,
  updateIndustry as updateIndustryRecord,
  updateIndustryStatus as updateIndustryStatusRecord,
} from '../services/industry.service.js'
import type {
  CreateIndustryInput,
  IndustryListQuery,
  IndustryStatusUpdateInput,
  UpdateIndustryInput,
} from '../validators/industry.validator.js'
import type { DataResponse, IndustryResponse, IndustryStatistics } from '../types/industry.types.js'

type IdParams = { id: string }

export const listIndustries: RequestHandler<
  ParamsDictionary,
  DataResponse<IndustryResponse[]>,
  unknown,
  IndustryListQuery
> = async (request, response, next) => {
  try {
    response.status(200).json({ data: await getIndustryRecords(request.query) })
  } catch (error) {
    next(error)
  }
}

export const industryStatistics: RequestHandler<
  ParamsDictionary,
  DataResponse<IndustryStatistics>
> = async (_request, response, next) => {
  try {
    response.status(200).json({ data: await getIndustryStatistics() })
  } catch (error) {
    next(error)
  }
}

export const getIndustry: RequestHandler<
  IdParams,
  DataResponse<IndustryResponse>
> = async (request, response, next) => {
  try {
    response.status(200).json({ data: await getIndustryRecord(request.params.id) })
  } catch (error) {
    next(error)
  }
}

export const createIndustry: RequestHandler<
  ParamsDictionary,
  DataResponse<IndustryResponse>,
  CreateIndustryInput
> = async (request, response, next) => {
  try {
    response.status(201).json({ data: await createIndustryRecord(request.body) })
  } catch (error) {
    next(error)
  }
}

export const updateIndustry: RequestHandler<
  IdParams,
  DataResponse<IndustryResponse>,
  UpdateIndustryInput
> = async (request, response, next) => {
  try {
    response.status(200).json({
      data: await updateIndustryRecord(request.params.id, request.body),
    })
  } catch (error) {
    next(error)
  }
}

export const updateIndustryStatus: RequestHandler<
  IdParams,
  DataResponse<IndustryResponse>,
  IndustryStatusUpdateInput
> = async (request, response, next) => {
  try {
    response.status(200).json({
      data: await updateIndustryStatusRecord(request.params.id, request.body),
    })
  } catch (error) {
    next(error)
  }
}

export const deleteIndustry: RequestHandler<
  IdParams,
  { data: { id: string; deleted: true } }
> = async (request, response, next) => {
  try {
    response.status(200).json({ data: await deleteIndustryRecord(request.params.id) })
  } catch (error) {
    next(error)
  }
}
