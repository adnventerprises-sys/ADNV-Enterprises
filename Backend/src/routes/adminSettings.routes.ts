import { Router } from 'express'
import express from 'express'
import { UserRole } from '../generated/prisma/enums.js'
import {
  getAdminSettings,
  getAdminProfilePhoto,
  deleteAdminProfilePhoto,
  updateAdminPassword,
  updateAdminProfile,
  updateAdminSettings,
  uploadAdminProfilePhoto,
} from '../controllers/adminSettings.controller.js'
import { authenticate } from '../middlewares/authenticate.js'
import { authorize } from '../middlewares/authorize.js'
import { validate } from '../middlewares/validate.js'
import {
  adminProfileUpdateSchema,
  adminSettingsUpdateSchema,
  changeAdminPasswordSchema,
} from '../validators/adminSettings.validator.js'

export const adminSettingsRouter = Router()

adminSettingsRouter.use(authenticate, authorize(UserRole.ADMIN))
adminSettingsRouter.get('/', getAdminSettings)
adminSettingsRouter.get('/profile/photo', getAdminProfilePhoto)
adminSettingsRouter.put(
  '/profile/photo',
  express.raw({
    type: ['image/jpeg', 'image/png', 'image/webp'],
    limit: '2mb',
  }),
  uploadAdminProfilePhoto,
)
adminSettingsRouter.delete('/profile/photo', deleteAdminProfilePhoto)
adminSettingsRouter.put(
  '/profile',
  validate(adminProfileUpdateSchema),
  updateAdminProfile,
)
adminSettingsRouter.put(
  '/',
  validate(adminSettingsUpdateSchema),
  updateAdminSettings,
)
adminSettingsRouter.post(
  '/password',
  validate(changeAdminPasswordSchema),
  updateAdminPassword,
)
