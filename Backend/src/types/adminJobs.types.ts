import type { EmploymentType, JobStatus } from '../generated/prisma/enums.js'
import type { CreateJobInput } from '../validators/adminJobs.validator.js'

export type AdminJobStatus =
  | 'Draft'
  | 'Pending Review'
  | 'Active'
  | 'Paused'
  | 'Closed'
  | 'Rejected'

export type AdminEmploymentType =
  | 'Full-time'
  | 'Part-time'
  | 'Contract'
  | 'Apprenticeship'
  | 'Temporary'

export interface AdminJobRecord {
  id: string
  title: string
  employer: string
  industry: string
  location: string
  employmentType: AdminEmploymentType
  postedDate: string
  applicationsCount: number
  status: AdminJobStatus
}

export interface AdminJobStatistics {
  totalJobs: number
  activeJobs: number
  pendingReviewJobs: number
  closedJobs: number
}

export interface AdminEmployerOption {
  id: string
  companyName: string
  companyLocation: string
  industry: string | null
}

export type AdminJobDetails = Omit<CreateJobInput, 'status'> & {
  id: string
  status: JobStatus
}

export interface DataResponse<T> {
  data: T
}

export function toAdminJobStatus(status: JobStatus): AdminJobStatus {
  const labels: Record<JobStatus, AdminJobStatus> = {
    DRAFT: 'Draft',
    PENDING_REVIEW: 'Pending Review',
    ACTIVE: 'Active',
    PAUSED: 'Paused',
    CLOSED: 'Closed',
    REJECTED: 'Rejected',
  }
  return labels[status]
}

export function toAdminEmploymentType(type: EmploymentType): AdminEmploymentType {
  const labels: Record<EmploymentType, AdminEmploymentType> = {
    FULL_TIME: 'Full-time',
    PART_TIME: 'Part-time',
    CONTRACT: 'Contract',
    APPRENTICESHIP: 'Apprenticeship',
    TEMPORARY: 'Temporary',
  }
  return labels[type]
}
