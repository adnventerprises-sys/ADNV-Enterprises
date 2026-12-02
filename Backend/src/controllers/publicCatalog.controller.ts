import type { RequestHandler } from 'express'
import { getActiveIndustries } from '../services/industry.service.js'
import { getActiveServices } from '../services/service.service.js'
import type { DataResponse, IndustryResponse } from '../types/industry.types.js'
import type { ServiceDataResponse, ServiceResponse } from '../types/service.types.js'

export const listPublicIndustries: RequestHandler<
  object,
  DataResponse<IndustryResponse[]>
> = async (_request, response, next) => {
  try {
    response.status(200).json({ data: await getActiveIndustries() })
  } catch (error) {
    next(error)
  }
}

export const listPublicServices: RequestHandler<
  object,
  ServiceDataResponse<ServiceResponse[]>
> = async (_request, response, next) => {
  try {
    response.status(200).json({ data: await getActiveServices() })
  } catch (error) {
    next(error)
  }
}
