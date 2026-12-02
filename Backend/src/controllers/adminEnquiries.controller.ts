import type { RequestHandler } from 'express'
import type { ParamsDictionary } from 'express-serve-static-core'
import { EnquiryStatus } from '../generated/prisma/enums.js'
import {
  getAdminEnquiry as getEnquiry,
  getAdminEnquiryStatistics as getStatistics,
  listAdminEnquiries as listEnquiries,
  updateAdminEnquiry as updateEnquiry,
} from '../services/enquiries.service.js'
import type {
  AdminEnquiryRecord,
  AdminEnquiryStatistics,
  EnquiryDataResponse,
} from '../types/adminEnquiries.types.js'
import type {
  AdminEnquiryListQuery,
  UpdateEnquiryInput,
} from '../validators/enquiries.validator.js'

type EnquiryIdParams = { id: string }

export const adminEnquiryStatistics: RequestHandler<
  ParamsDictionary,
  EnquiryDataResponse<AdminEnquiryStatistics>
> = async (_request, response, next) => {
  try {
    response.status(200).json({ data: await getStatistics() })
  } catch (error) {
    next(error)
  }
}

export const listAdminEnquiries: RequestHandler<
  ParamsDictionary,
  EnquiryDataResponse<{ enquiries: AdminEnquiryRecord[]; total: number }>,
  unknown,
  AdminEnquiryListQuery
> = async (request, response, next) => {
  try {
    response.status(200).json({ data: await listEnquiries(request.query) })
  } catch (error) {
    next(error)
  }
}

export const getAdminEnquiry: RequestHandler<
  EnquiryIdParams,
  EnquiryDataResponse<AdminEnquiryRecord>
> = async (request, response, next) => {
  try {
    response.status(200).json({ data: await getEnquiry(request.params.id) })
  } catch (error) {
    next(error)
  }
}

export const updateAdminEnquiry: RequestHandler<
  EnquiryIdParams,
  EnquiryDataResponse<AdminEnquiryRecord>,
  UpdateEnquiryInput
> = async (request, response, next) => {
  try {
    response.status(200).json({
      data: await updateEnquiry(request.params.id, request.body),
    })
  } catch (error) {
    next(error)
  }
}
