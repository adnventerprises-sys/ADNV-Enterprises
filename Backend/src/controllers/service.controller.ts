import type { RequestHandler } from 'express'
import type { ParamsDictionary } from 'express-serve-static-core'
import {
  createService as createServiceRecord,
  deleteService as deleteServiceRecord,
  getServiceById as getServiceRecord,
  getServiceStatistics,
  getServices as getServiceRecords,
  updateService as updateServiceRecord,
  updateServiceStatus as updateServiceStatusRecord,
} from '../services/service.service.js'
import type {
  CreateServiceInput,
  ServiceListQuery,
  ServiceStatusUpdateInput,
  UpdateServiceInput,
} from '../validators/service.validator.js'
import type {
  ServiceDataResponse,
  ServiceResponse,
  ServiceStatistics,
} from '../types/service.types.js'

type IdParams = { id: string }

export const listServices: RequestHandler<
  ParamsDictionary,
  ServiceDataResponse<ServiceResponse[]>,
  unknown,
  ServiceListQuery
> = async (request, response, next) => {
  try {
    response.status(200).json({ data: await getServiceRecords(request.query) })
  } catch (error) {
    next(error)
  }
}

export const serviceStatistics: RequestHandler<
  ParamsDictionary,
  ServiceDataResponse<ServiceStatistics>
> = async (_request, response, next) => {
  try {
    response.status(200).json({ data: await getServiceStatistics() })
  } catch (error) {
    next(error)
  }
}

export const getService: RequestHandler<
  IdParams,
  ServiceDataResponse<ServiceResponse>
> = async (request, response, next) => {
  try {
    response.status(200).json({ data: await getServiceRecord(request.params.id) })
  } catch (error) {
    next(error)
  }
}

export const createService: RequestHandler<
  ParamsDictionary,
  ServiceDataResponse<ServiceResponse>,
  CreateServiceInput
> = async (request, response, next) => {
  try {
    response.status(201).json({ data: await createServiceRecord(request.body) })
  } catch (error) {
    next(error)
  }
}

export const updateService: RequestHandler<
  IdParams,
  ServiceDataResponse<ServiceResponse>,
  UpdateServiceInput
> = async (request, response, next) => {
  try {
    response.status(200).json({
      data: await updateServiceRecord(request.params.id, request.body),
    })
  } catch (error) {
    next(error)
  }
}

export const updateServiceStatus: RequestHandler<
  IdParams,
  ServiceDataResponse<ServiceResponse>,
  ServiceStatusUpdateInput
> = async (request, response, next) => {
  try {
    response.status(200).json({
      data: await updateServiceStatusRecord(request.params.id, request.body),
    })
  } catch (error) {
    next(error)
  }
}

export const deleteService: RequestHandler<
  IdParams,
  { data: { id: string; deleted: true } }
> = async (request, response, next) => {
  try {
    response.status(200).json({ data: await deleteServiceRecord(request.params.id) })
  } catch (error) {
    next(error)
  }
}
