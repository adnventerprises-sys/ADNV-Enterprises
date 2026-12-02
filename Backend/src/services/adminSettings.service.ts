import bcrypt from 'bcryptjs'
import {
  AdminDefaultPage,
  AdminSidebarMode,
  AdminTheme,
  UserRole,
} from '../generated/prisma/enums.js'
import { prisma } from '../config/prisma.js'
import { HttpError } from '../utils/http-error.js'
import {
  readAdminPhoto,
  removeAdminPhoto,
  storeAdminPhoto,
} from './adminPhotoStorage.service.js'
import type {
  AdminProfileUpdateInput,
  AdminSettingsUpdateInput,
  ChangeAdminPasswordInput,
} from '../validators/adminSettings.validator.js'
import type { AdminSettingsResponse } from '../types/adminSettings.types.js'

const themeToDb: Record<AdminSettingsUpdateInput['preferences']['theme'], AdminTheme> = {
  Light: AdminTheme.LIGHT,
  Dark: AdminTheme.DARK,
  System: AdminTheme.SYSTEM,
}

const defaultPageToDb: Record<
  AdminSettingsUpdateInput['preferences']['defaultPage'],
  AdminDefaultPage
> = {
  Dashboard: AdminDefaultPage.DASHBOARD,
  Jobs: AdminDefaultPage.JOBS,
  Applications: AdminDefaultPage.APPLICATIONS,
  Candidates: AdminDefaultPage.CANDIDATES,
}

const sidebarToDb: Record<
  AdminSettingsUpdateInput['preferences']['sidebarMode'],
  AdminSidebarMode
> = {
  Expanded: AdminSidebarMode.EXPANDED,
  Collapsed: AdminSidebarMode.COLLAPSED,
}

function nameFromEmail(email: string): string {
  const localPart = email.split('@')[0] ?? ''
  return localPart
    .replace(/[._-]+/g, ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase())
    .slice(0, 200) || 'Administrator'
}

async function ensureAdminSettings(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true, mobile: true, role: true },
  })
  if (!user || user.role !== UserRole.ADMIN) {
    throw new HttpError(403, 'ADMIN_ACCESS_REQUIRED', 'Admin access is required.')
  }

  const profile = await prisma.adminProfile.upsert({
    where: { userId },
    create: { userId, fullName: nameFromEmail(user.email) },
    update: {},
  })
  const settings = await prisma.adminSettings.upsert({
    where: { adminProfileId: profile.id },
    create: { adminProfileId: profile.id },
    update: {},
  })
  return { user, profile, settings }
}

function toResponse(
  user: { email: string; mobile: string | null },
  profile: {
    fullName: string
    designation: string | null
    department: string | null
    photoObjectKey: string | null
    photoFileName: string | null
  },
  settings: {
    newCandidateRegistrations: boolean
    newEmployerRegistrations: boolean
    newJobSubmissions: boolean
    newApplications: boolean
    newHiringRequirements: boolean
    newContactEnquiries: boolean
    interviewUpdates: boolean
    systemNotifications: boolean
    websiteUpdates: boolean
    emailChannel: boolean
    smsChannel: boolean
    inAppChannel: boolean
    theme: AdminTheme
    defaultPage: AdminDefaultPage
    tableRows: number
    sidebarMode: AdminSidebarMode
    language: string
  },
): AdminSettingsResponse {
  return {
    profile: {
      fullName: profile.fullName,
      email: user.email,
      mobile: user.mobile ?? '',
      designation: profile.designation ?? '',
      department: profile.department ?? '',
      photoAvailable: Boolean(profile.photoObjectKey),
      photoFileName: profile.photoFileName,
    },
    notifications: {
      newCandidateRegistrations: settings.newCandidateRegistrations,
      newEmployerRegistrations: settings.newEmployerRegistrations,
      newJobSubmissions: settings.newJobSubmissions,
      newApplications: settings.newApplications,
      newHiringRequirements: settings.newHiringRequirements,
      newContactEnquiries: settings.newContactEnquiries,
      interviewUpdates: settings.interviewUpdates,
      systemNotifications: settings.systemNotifications,
      websiteUpdates: settings.websiteUpdates,
      emailChannel: settings.emailChannel,
      smsChannel: settings.smsChannel,
      inAppChannel: settings.inAppChannel,
    },
    preferences: {
      theme: settings.theme[0] + settings.theme.slice(1).toLowerCase() as
        AdminSettingsResponse['preferences']['theme'],
      defaultPage: settings.defaultPage[0] + settings.defaultPage.slice(1).toLowerCase() as
        AdminSettingsResponse['preferences']['defaultPage'],
      tableRows: settings.tableRows as AdminSettingsResponse['preferences']['tableRows'],
      sidebarMode: settings.sidebarMode[0] + settings.sidebarMode.slice(1).toLowerCase() as
        AdminSettingsResponse['preferences']['sidebarMode'],
      language: settings.language as 'English',
    },
  }
}

export async function getAdminSettings(userId: string): Promise<AdminSettingsResponse> {
  const { user, profile, settings } = await ensureAdminSettings(userId)
  return toResponse(user, profile, settings)
}

export async function updateAdminProfile(
  userId: string,
  input: AdminProfileUpdateInput,
): Promise<AdminSettingsResponse['profile']> {
  const { profile } = await ensureAdminSettings(userId)
  await prisma.$transaction([
    prisma.user.update({
      where: { id: userId },
      data: { mobile: input.mobile || null },
    }),
    prisma.adminProfile.update({
      where: { id: profile.id },
      data: {
        fullName: input.fullName,
        designation: input.designation || null,
        department: input.department || null,
      },
    }),
  ])

  const updated = await ensureAdminSettings(userId)
  return toResponse(updated.user, updated.profile, updated.settings).profile
}

export async function updateAdminSettings(
  userId: string,
  input: AdminSettingsUpdateInput,
): Promise<AdminSettingsResponse> {
  const { user, profile } = await ensureAdminSettings(userId)
  const { notifications, preferences } = input
  const settings = await prisma.adminSettings.upsert({
    where: { adminProfileId: profile.id },
    create: {
      adminProfileId: profile.id,
      ...notifications,
      theme: themeToDb[preferences.theme],
      defaultPage: defaultPageToDb[preferences.defaultPage],
      tableRows: preferences.tableRows,
      sidebarMode: sidebarToDb[preferences.sidebarMode],
      language: preferences.language,
    },
    update: {
      ...notifications,
      theme: themeToDb[preferences.theme],
      defaultPage: defaultPageToDb[preferences.defaultPage],
      tableRows: preferences.tableRows,
      sidebarMode: sidebarToDb[preferences.sidebarMode],
      language: preferences.language,
    },
  })
  return toResponse(user, profile, settings)
}

export async function changeAdminPassword(
  userId: string,
  input: ChangeAdminPasswordInput,
): Promise<void> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { passwordHash: true, role: true },
  })
  if (!user || user.role !== UserRole.ADMIN) {
    throw new HttpError(403, 'ADMIN_ACCESS_REQUIRED', 'Admin access is required.')
  }
  if (!(await bcrypt.compare(input.currentPassword, user.passwordHash))) {
    throw new HttpError(400, 'CURRENT_PASSWORD_INCORRECT', 'Current password is incorrect.')
  }

  const passwordHash = await bcrypt.hash(input.newPassword, 12)
  await prisma.user.update({ where: { id: userId }, data: { passwordHash } })
}

export async function saveAdminProfilePhoto(
  userId: string,
  buffer: Buffer,
  fileName: string,
  contentType: string,
): Promise<void> {
  const { profile } = await ensureAdminSettings(userId)
  const storedPhoto = await storeAdminPhoto(buffer, fileName, contentType)
  try {
    await prisma.adminProfile.update({
      where: { id: profile.id },
      data: {
        photoObjectKey: storedPhoto.objectKey,
        photoFileName: storedPhoto.fileName,
        photoContentType: storedPhoto.contentType,
        photoSizeBytes: storedPhoto.sizeBytes,
      },
    })
  } catch (error) {
    await storedPhoto.remove()
    throw error
  }
  if (profile.photoObjectKey) await removeAdminPhoto(profile.photoObjectKey)
}

export async function getAdminProfilePhoto(userId: string) {
  const { profile } = await ensureAdminSettings(userId)
  if (!profile.photoObjectKey) {
    throw new HttpError(404, 'PROFILE_PHOTO_NOT_FOUND', 'The profile photo was not found.')
  }
  return readAdminPhoto(profile.photoObjectKey)
}

export async function deleteAdminProfilePhoto(userId: string): Promise<void> {
  const { profile } = await ensureAdminSettings(userId)
  if (!profile.photoObjectKey) return
  await prisma.adminProfile.update({
    where: { id: profile.id },
    data: {
      photoObjectKey: null,
      photoFileName: null,
      photoContentType: null,
      photoSizeBytes: null,
    },
  })
  await removeAdminPhoto(profile.photoObjectKey)
}
