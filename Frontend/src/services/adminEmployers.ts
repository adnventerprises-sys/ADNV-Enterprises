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

export interface CreateAdminEmployerInput {
  companyName: string
  companyLocation: string
  contactPerson: string
  officialEmail: string
  mobile: string
  industry?: string | null
  companyType?: string | null
  companyWebsite?: string | null
  designation?: string | null
  aboutCompany?: string | null
  status?: AdminEmployerStatus
}

export function getAdminEmployers(signal?: AbortSignal): Promise<AdminEmployerRecord[]> {
  return apiRequest<AdminEmployerRecord[]>('/admin/employers', { signal })
}

export function getAdminEmployerStatistics(
  signal?: AbortSignal,
): Promise<AdminEmployerStatistics> {
  return apiRequest<AdminEmployerStatistics>('/admin/employers/stats', { signal })
}

export function createAdminEmployer(
  input: CreateAdminEmployerInput,
): Promise<AdminEmployerRecord> {
  return apiRequest<AdminEmployerRecord>('/admin/employers', {
    method: 'POST',
    body: input,
  })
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
