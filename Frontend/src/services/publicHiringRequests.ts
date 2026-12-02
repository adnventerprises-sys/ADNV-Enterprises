import { apiRequest } from './api'

export type PublicHiringEmploymentType =
  | 'FULL_TIME'
  | 'PART_TIME'
  | 'CONTRACT'
  | 'APPRENTICESHIP'

export interface PublicHiringRequestInput {
  companyName: string
  contactPerson: string
  officialEmail: string
  mobile: string
  companyLocation: string
  companyWebsite: string | null
  jobTitle: string
  industry: string
  openings: number
  employmentType: PublicHiringEmploymentType
  qualification: string
  experience: string
  salaryRange: string | null
  jobLocation: string
  jobDescription: string
  requiredSkills: string | null
  additionalMessage: string | null
  consentAccepted: true
}

export type HiringRequestEmailStatus = 'sent' | 'not_configured' | 'failed'

export function createPublicHiringRequest(
  input: PublicHiringRequestInput,
): Promise<{
  id: string
  status: 'SUBMITTED'
  emailNotifications: {
    admin: HiringRequestEmailStatus
    submitter: HiringRequestEmailStatus
  }
}> {
  return apiRequest('/public/hiring-requests', {
    method: 'POST',
    body: input,
    authenticated: false,
  })
}
