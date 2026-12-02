import type { EnquiryStatus, EnquiryType } from '../generated/prisma/enums.js'

export type AdminEnquiryStatus =
  | 'New'
  | 'In Progress'
  | 'Awaiting Response'
  | 'Resolved'
  | 'Closed'

export interface AdminEnquiryRecord {
  id: string
  fullName: string
  email: string
  mobile: string
  enquiryType: string
  subject: string
  message: string
  submissionDate: string
  status: AdminEnquiryStatus
  internalNotes: string | null
  responseNotes: string | null
}

export interface AdminEnquiryStatistics {
  totalEnquiries: number
  newEnquiries: number
  inProgress: number
  resolved: number
}

export interface EnquiryDataResponse<T> {
  data: T
}

export function toAdminEnquiryStatus(status: EnquiryStatus): AdminEnquiryStatus {
  const labels: Record<EnquiryStatus, AdminEnquiryStatus> = {
    NEW: 'New',
    IN_PROGRESS: 'In Progress',
    AWAITING_RESPONSE: 'Awaiting Response',
    RESOLVED: 'Resolved',
    CLOSED: 'Closed',
  }
  return labels[status]
}

export function toAdminEnquiryType(type: EnquiryType): string {
  const labels: Record<EnquiryType, string> = {
    JOB_SEEKER: 'Job Seeker',
    EMPLOYER: 'Employer',
    RECRUITMENT_SERVICES: 'Recruitment Services',
    GENERAL_ENQUIRY: 'General Enquiry',
  }
  return labels[type]
}
