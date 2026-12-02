import { apiRequest, getAdminFile, uploadAdminFile } from './api'

export interface AdminProfileSettings {
  fullName: string
  email: string
  mobile: string
  designation: string
  department: string
  photoAvailable: boolean
  photoFileName: string | null
}

export interface AdminNotificationSettings {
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
}

export interface AdminPreferenceSettings {
  theme: 'Light' | 'Dark' | 'System'
  defaultPage: 'Dashboard' | 'Jobs' | 'Applications' | 'Candidates'
  tableRows: 10 | 25 | 50
  sidebarMode: 'Expanded' | 'Collapsed'
  language: 'English'
}

export interface AdminSettingsData {
  profile: AdminProfileSettings
  notifications: AdminNotificationSettings
  preferences: AdminPreferenceSettings
}

export interface AdminProfileInput {
  fullName: string
  mobile: string
  designation: string
  department: string
}

export function getAdminSettings(signal?: AbortSignal): Promise<AdminSettingsData> {
  return apiRequest('/admin/settings', {
    ...(signal ? { signal } : {}),
  })
}

export function updateAdminProfile(
  input: AdminProfileInput,
): Promise<AdminProfileSettings> {
  return apiRequest('/admin/settings/profile', {
    method: 'PUT',
    body: input,
  })
}

export function saveAdminSettings(
  input: Pick<AdminSettingsData, 'notifications' | 'preferences'>,
): Promise<AdminSettingsData> {
  return apiRequest('/admin/settings', {
    method: 'PUT',
    body: input,
  })
}

export function changeAdminPassword(input: {
  currentPassword: string
  newPassword: string
}): Promise<{ changed: true }> {
  return apiRequest('/admin/settings/password', {
    method: 'POST',
    body: input,
  })
}

export function uploadAdminProfilePhoto(file: File): Promise<void> {
  return uploadAdminFile('/admin/settings/profile/photo', file)
}

export function getAdminProfilePhoto(): Promise<Blob> {
  return getAdminFile('/admin/settings/profile/photo')
}

export function deleteAdminProfilePhoto(): Promise<{ deleted: true }> {
  return apiRequest('/admin/settings/profile/photo', { method: 'DELETE' })
}
