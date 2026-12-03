import type { ApplicationStatus, Gender } from '../generated/prisma/enums.js'
import type { EmailDeliveryStatus } from '../services/smtpEmail.service.js'

export type ApplicationStatusEmailStatus = EmailDeliveryStatus | 'skipped'

export interface AdminApplicationResponse {
  id: string
  candidateName: string
  email: string
  mobile: string
  dateOfBirth: string | null
  qualification: string
  specialization: string | null
  institution: string | null
  graduationYear: number | null
  gender: Gender | null
  experience: string
  totalExperience: string | null
  previousEmployer: string | null
  previousRole: string | null
  currentLocation: string
  skills: string[]
  jobTitle: string
  industry: string
  employmentType: string
  jobLocation: string
  companyName: string
  contactPerson: string
  appliedDate: string
  status: ApplicationStatus
  resumeFileName: string
  coverLetter: string | null
}

export interface AdminApplicationStatusUpdateResponse extends AdminApplicationResponse {
  emailNotification: {
    status: ApplicationStatusEmailStatus
    recipient: string
  }
}

export interface AdminApplicationStatistics {
  totalApplications: number
  newApplications: number
  underReview: number
  shortlisted: number
  interviewsScheduled: number
  selectedCandidates: number
}
