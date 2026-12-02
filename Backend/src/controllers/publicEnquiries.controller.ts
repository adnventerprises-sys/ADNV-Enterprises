import type { RequestHandler } from 'express'
import type { ParamsDictionary } from 'express-serve-static-core'
import { createPublicEnquiry as createEnquiry } from '../services/enquiries.service.js'
import type { EnquiryDataResponse } from '../types/adminEnquiries.types.js'
import type { CreatePublicEnquiryInput } from '../validators/enquiries.validator.js'

export const createPublicEnquiry: RequestHandler<
  ParamsDictionary,
  EnquiryDataResponse<{ id: string; status: 'NEW' }>,
  CreatePublicEnquiryInput
> = async (request, response, next) => {
  try {
    response.status(201).json({ data: await createEnquiry(request.body) })
  } catch (error) {
    next(error)
  }
}
