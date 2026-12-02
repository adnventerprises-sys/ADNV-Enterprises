import { apiRequest } from './api'

export type AdminEmployerStatus =
  | 'Active'
  | 'Pending Verification'
  | 'Inactive'
  | 'Suspended'
  | 'Rejected'

export interface AdminEmployerRecord {
  id: string
  companyName: string
  companyWebsite?: string
  industry: string
  companyType: string
  companySize?: string
  yearEstablished?: string
  description?: string
  contactPerson: string
  designation?: string
  officialEmail: string
  mobile: string
  country?: string
  state?: string
  city?: string
  area?: string
  pinCode?: string
  completeAddress?: string
  location: string
  registrationDate: string
  verificationStatus: AdminEmployerStatus
  status: AdminEmployerStatus
}

export interface AdminEmployerStatistics {
  totalEmployers: number
  activeEmployers: number
  pendingVerification: number
  inactiveEmployers: number
}

export function getAdminEmployers(signal?: AbortSignal): Promise<AdminEmployerRecord[]> {
  return apiRequest<AdminEmployerRecord[]>('/admin/employers', { signal })
}

export function getAdminEmployerStatistics(
  signal?: AbortSignal,
): Promise<AdminEmployerStatistics> {
  return apiRequest<AdminEmployerStatistics>('/admin/employers/stats', { signal })
}

export function updateAdminEmployerStatus(
  id: string,
  status: AdminEmployerStatus,
): Promise<AdminEmployerRecord> {
  return apiRequest<AdminEmployerRecord>(
    `/admin/employers/${encodeURIComponent(id)}/status`,
    { method: 'PATCH', body: { status } },
  )
}
