import type {
  EmploymentType,
  RequirementPriority,
  RequirementStatus,
  SalaryType,
  WorkMode,
} from '../generated/prisma/enums.js'

export type AdminRequirementStatus =
  | 'Submitted'
  | 'Pending Review'
  | 'In Progress'
  | 'Candidate Sourcing'
  | 'Interview Coordination'
  | 'Completed'
  | 'Rejected'
  | 'Closed'

export interface AdminRequirementRecord {
  id: string
  source: 'Employer Portal' | 'Public Website'
  companyName: string
  contactPerson: string
  designation?: string
  officialEmail: string
  mobile: string
  companyLocation: string
  companyWebsite?: string
  jobTitle: string
  industry: string
  department?: string
  openings: number
  employmentType: string
  workMode: string
  jobLocation: string
  qualification: string
  experience: string
  minExperience: number | null
  maxExperience: number | null
  requiredSkills: string
  preferredSkills?: string
  responsibilities: string
  salaryRange?: string
  salaryType: string
  benefits?: string
  expectedJoiningDate?: string
  priority: 'Normal' | 'Urgent'
  description?: string
  additionalMessage?: string
  submissionDate: string
  status: AdminRequirementStatus
}

export interface RequirementStatistics {
  totalRequirements: number
  pendingReview: number
  inProgress: number
  completed: number
}

export interface EmployerRequirementContext {
  employerProfileId: string
  companyName: string
  contactPerson: string
  designation: string | null
  officialEmail: string
  mobile: string
  companyLocation: string
  industry: string | null
}

export interface RequirementDataResponse<T> {
  data: T
}

export function toAdminRequirementStatus(
  status: RequirementStatus,
): AdminRequirementStatus {
  const labels: Record<RequirementStatus, AdminRequirementStatus> = {
    SUBMITTED: 'Submitted',
    PENDING_REVIEW: 'Pending Review',
    IN_PROGRESS: 'In Progress',
    CANDIDATE_SOURCING: 'Candidate Sourcing',
    INTERVIEW_COORDINATION: 'Interview Coordination',
    COMPLETED: 'Completed',
    REJECTED: 'Rejected',
    CLOSED: 'Closed',
  }
  return labels[status]
}

export function employmentTypeLabel(type: EmploymentType): string {
  const labels: Record<EmploymentType, string> = {
    FULL_TIME: 'Full-time',
    PART_TIME: 'Part-time',
    CONTRACT: 'Contract',
    APPRENTICESHIP: 'Apprenticeship',
    TEMPORARY: 'Temporary',
  }
  return labels[type]
}

export function workModeLabel(mode: WorkMode): string {
  const labels: Record<WorkMode, string> = {
    ON_SITE: 'On-site',
    HYBRID: 'Hybrid',
    REMOTE: 'Remote',
  }
  return labels[mode]
}

export function salaryTypeLabel(type: SalaryType): string {
  const labels: Record<SalaryType, string> = {
    MONTHLY: 'Monthly',
    ANNUAL: 'Annual',
    NEGOTIABLE: 'Negotiable',
  }
  return labels[type]
}

export function requirementPriorityLabel(priority: RequirementPriority): 'Normal' | 'Urgent' {
  return priority === 'URGENT' ? 'Urgent' : 'Normal'
}
