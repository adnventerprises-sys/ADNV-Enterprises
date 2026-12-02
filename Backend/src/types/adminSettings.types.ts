import type { AdminSettingsUpdateInput } from '../validators/adminSettings.validator.js'

export type { AdminSettingsUpdateInput }

export interface AdminSettingsResponse {
  profile: {
    fullName: string
    email: string
    mobile: string
    designation: string
    department: string
    photoAvailable: boolean
    photoFileName: string | null
  }
  notifications: AdminSettingsUpdateInput['notifications']
  preferences: AdminSettingsUpdateInput['preferences']
}

export interface AdminSettingsDataResponse<T> {
  data: T
}
