import type { RequestHandler } from 'express'
import type { ParamsDictionary } from 'express-serve-static-core'
import {
  changeAdminPassword as changePassword,
  deleteAdminProfilePhoto as deleteProfilePhoto,
  getAdminProfilePhoto as loadProfilePhoto,
  getAdminSettings as loadAdminSettings,
  updateAdminProfile as saveAdminProfile,
  updateAdminSettings as saveAdminSettings,
  saveAdminProfilePhoto as saveProfilePhoto,
} from '../services/adminSettings.service.js'
import type {
  AdminSettingsDataResponse,
  AdminSettingsResponse,
} from '../types/adminSettings.types.js'
import type {
  AdminProfileUpdateInput,
  AdminSettingsUpdateInput,
  ChangeAdminPasswordInput,
} from '../validators/adminSettings.validator.js'
import { HttpError } from '../utils/http-error.js'

function authenticatedAdminId(request: Parameters<RequestHandler>[0]): string {
  if (!request.user) {
    throw new HttpError(401, 'AUTHENTICATION_REQUIRED', 'Authentication is required.')
  }
  return request.user.id
}

export const getAdminSettings: RequestHandler<
  ParamsDictionary,
  AdminSettingsDataResponse<AdminSettingsResponse>
> = async (request, response, next) => {
  try {
    response.status(200).json({
      data: await loadAdminSettings(authenticatedAdminId(request)),
    })
  } catch (error) {
    next(error)
  }
}

export const updateAdminProfile: RequestHandler<
  ParamsDictionary,
  AdminSettingsDataResponse<AdminSettingsResponse['profile']>,
  AdminProfileUpdateInput
> = async (request, response, next) => {
  try {
    response.status(200).json({
      data: await saveAdminProfile(authenticatedAdminId(request), request.body),
    })
  } catch (error) {
    next(error)
  }
}

export const updateAdminSettings: RequestHandler<
  ParamsDictionary,
  AdminSettingsDataResponse<AdminSettingsResponse>,
  AdminSettingsUpdateInput
> = async (request, response, next) => {
  try {
    response.status(200).json({
      data: await saveAdminSettings(authenticatedAdminId(request), request.body),
    })
  } catch (error) {
    next(error)
  }
}

export const updateAdminPassword: RequestHandler<
  ParamsDictionary,
  AdminSettingsDataResponse<{ changed: true }>,
  ChangeAdminPasswordInput
> = async (request, response, next) => {
  try {
    await changePassword(authenticatedAdminId(request), request.body)
    response.status(200).json({ data: { changed: true } })
  } catch (error) {
    next(error)
  }
}

export const uploadAdminProfilePhoto: RequestHandler = async (
  request,
  response,
  next,
) => {
  try {
    if (!Buffer.isBuffer(request.body)) {
      throw new HttpError(
        400,
        'INVALID_PHOTO_UPLOAD',
        'Upload a JPG, PNG, or WEBP image.',
      )
    }
    let fileName: string
    try {
      fileName = decodeURIComponent(request.header('x-file-name') ?? '')
    } catch {
      throw new HttpError(400, 'INVALID_PHOTO_NAME', 'The selected image filename is invalid.')
    }
    await saveProfilePhoto(
      authenticatedAdminId(request),
      request.body,
      fileName,
      request.header('content-type') ?? '',
    )
    response.status(200).json({ data: { saved: true } })
  } catch (error) {
    next(error)
  }
}

export const getAdminProfilePhoto: RequestHandler = async (
  request,
  response,
  next,
) => {
  try {
    const photo = await loadProfilePhoto(authenticatedAdminId(request))
    response
      .status(200)
      .set('Content-Type', photo.contentType)
      .set('Cache-Control', 'private, no-store')
      .set('X-Content-Type-Options', 'nosniff')
      .send(photo.buffer)
  } catch (error) {
    next(error)
  }
}

export const deleteAdminProfilePhoto: RequestHandler = async (
  request,
  response,
  next,
) => {
  try {
    await deleteProfilePhoto(authenticatedAdminId(request))
    response.status(200).json({ data: { deleted: true } })
  } catch (error) {
    next(error)
  }
}
