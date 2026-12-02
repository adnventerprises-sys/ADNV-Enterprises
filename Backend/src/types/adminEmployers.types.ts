import type { EmployerStatus } from '../generated/prisma/enums.js'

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

export interface DataResponse<T> {
  data: T
}

export function toAdminEmployerStatus(status: EmployerStatus): AdminEmployerStatus {
  const labels: Record<EmployerStatus, AdminEmployerStatus> = {
    ACTIVE: 'Active',
    PENDING_VERIFICATION: 'Pending Verification',
    INACTIVE: 'Inactive',
    SUSPENDED: 'Suspended',
    REJECTED: 'Rejected',
  }
  return labels[status]
}
