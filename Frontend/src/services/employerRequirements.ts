import { apiRequest } from './api'
import type {
  AdminRequirementRecord,
  AdminRequirementStatus,
} from '../components/admin/AdminRequirementDetailsModal'

export type RequirementEmploymentType =
  | 'FULL_TIME'
  | 'PART_TIME'
  | 'CONTRACT'
  | 'APPRENTICESHIP'

export type RequirementWorkMode = 'ON_SITE' | 'HYBRID' | 'REMOTE'
export type RequirementSalaryType = 'MONTHLY' | 'ANNUAL' | 'NEGOTIABLE'
export type RequirementPriority = 'NORMAL' | 'URGENT'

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

export interface EmployerRequirementInput {
  jobTitle: string
  industry: string
  department: string | null
  openings: number
  employmentType: RequirementEmploymentType
  jobLocation: string
  workMode: RequirementWorkMode
  minQualification: string
  preferredQualification: string | null
  experienceLevel: string
  minExperience: number | null
  maxExperience: number | null
  requiredSkills: string
  preferredSkills: string | null
  responsibilities: string
  minSalary: number | null
  maxSalary: number | null
  salaryType: RequirementSalaryType
  benefits: string | null
  expectedJoiningDate: string | null
  priority: RequirementPriority
  requirementDescription: string | null
  additionalMessage: string | null
  consentAccepted: true
}

export interface RequirementStatistics {
  totalRequirements: number
  pendingReview: number
  inProgress: number
  completed: number
}

export interface RequirementFilters {
  company?: string
  job?: string
  industry?: string
  employmentType?: RequirementEmploymentType
  priority?: RequirementPriority
  status?: string
  location?: string
  sort: 'newest' | 'oldest'
}

const statusToApi: Record<AdminRequirementStatus, string> = {
  Submitted: 'SUBMITTED',
  'Pending Review': 'PENDING_REVIEW',
  'In Progress': 'IN_PROGRESS',
  'Candidate Sourcing': 'CANDIDATE_SOURCING',
  'Interview Coordination': 'INTERVIEW_COORDINATION',
  Completed: 'COMPLETED',
  Rejected: 'REJECTED',
  Closed: 'CLOSED',
}

function toQuery(filters: RequirementFilters): string {
  const params = new URLSearchParams()
  Object.entries(filters).forEach(([key, value]) => {
    if (!value) return
    params.set(
      key,
      key === 'status'
        ? statusToApi[value as AdminRequirementStatus] ?? value
        : value,
    )
  })
  return params.toString()
}

export function getEmployerRequirementContext(
  signal?: AbortSignal,
): Promise<EmployerRequirementContext> {
  return apiRequest('/employer/requirements/context', {
    authAs: 'employer',
    ...(signal ? { signal } : {}),
  })
}

export function getEmployerRequirements(
  signal?: AbortSignal,
): Promise<AdminRequirementRecord[]> {
  return apiRequest('/employer/requirements', {
    authAs: 'employer',
    ...(signal ? { signal } : {}),
  })
}

export function createEmployerRequirement(
  input: EmployerRequirementInput,
): Promise<AdminRequirementRecord> {
  return apiRequest('/employer/requirements', {
    method: 'POST',
    body: input,
    authAs: 'employer',
  })
}

export function getAdminRequirements(
  filters: RequirementFilters,
  signal?: AbortSignal,
): Promise<{ requirements: AdminRequirementRecord[]; total: number }> {
  const query = toQuery(filters)
  return apiRequest(`/admin/requirements${query ? `?${query}` : ''}`, {
    ...(signal ? { signal } : {}),
  })
}

export function getAdminRequirementStatistics(
  signal?: AbortSignal,
): Promise<RequirementStatistics> {
  return apiRequest('/admin/requirements/stats', {
    ...(signal ? { signal } : {}),
  })
}

export function getAdminRequirement(
  id: string,
  signal?: AbortSignal,
): Promise<AdminRequirementRecord> {
  return apiRequest(`/admin/requirements/${encodeURIComponent(id)}`, {
    ...(signal ? { signal } : {}),
  })
}

export function updateAdminRequirementStatus(
  id: string,
  status: AdminRequirementStatus,
): Promise<AdminRequirementRecord> {
  return apiRequest(`/admin/requirements/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    body: { status: statusToApi[status] },
  })
}
