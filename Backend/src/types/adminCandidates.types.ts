import type { CandidateStatus } from '../generated/prisma/enums.js'

export type AdminCandidateStatus =
  | 'Active'
  | 'Inactive'
  | 'Pending Verification'
  | 'Profile Incomplete'
  | 'Suspended'

export interface AdminCandidateRecord {
  id: string
  name: string
  email: string
  mobile: string
  location: string
  qualification: string
  institution?: string
  graduationYear?: string
  experience: 'Fresher' | 'Experienced'
  previousRole?: string
  skills: string[]
  preferredIndustry: string
  preferredLocation: string
  resumeFileName?: string
  registrationDate: string
  status: AdminCandidateStatus
}

export interface AdminCandidateStatistics {
  totalCandidates: number
  activeProfiles: number
  pendingVerification: number
  recentlyRegistered: number
}

export interface DataResponse<T> {
  data: T
}

export function toAdminCandidateStatus(status: CandidateStatus): AdminCandidateStatus {
  const labels: Record<CandidateStatus, AdminCandidateStatus> = {
    ACTIVE: 'Active',
    INACTIVE: 'Inactive',
    PENDING_VERIFICATION: 'Pending Verification',
    PROFILE_INCOMPLETE: 'Profile Incomplete',
    SUSPENDED: 'Suspended',
  }
  return labels[status]
}
