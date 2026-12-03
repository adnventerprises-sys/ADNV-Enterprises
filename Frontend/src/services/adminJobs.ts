import { apiRequest } from './api'

export type AdminJobStatus =
  | 'DRAFT'
  | 'PENDING_REVIEW'
  | 'ACTIVE'
  | 'PAUSED'
  | 'CLOSED'
  | 'REJECTED'

export type AdminEmploymentType =
  | 'FULL_TIME'
  | 'PART_TIME'
  | 'CONTRACT'
  | 'APPRENTICESHIP'
  | 'TEMPORARY'

export type AdminWorkMode = 'ON_SITE' | 'HYBRID' | 'REMOTE'
export type AdminSalaryType = 'MONTHLY' | 'ANNUAL' | 'NEGOTIABLE'

export interface AdminJobRecord {
  id: string
  title: string
  employer: string
  industry: string
  location: string
  employmentType: 'Full-time' | 'Part-time' | 'Contract' | 'Apprenticeship' | 'Temporary'
  postedDate: string
  applicationsCount: number
  status: 'Draft' | 'Pending Review' | 'Active' | 'Paused' | 'Closed' | 'Rejected'
}

export interface AdminJobStatistics {
  totalJobs: number
  activeJobs: number
  pendingReviewJobs: number
  closedJobs: number
}

export interface AdminJobEmployer {
  id: string
  companyName: string
  companyLocation?: string
  industry?: string | null
}

export interface AdminJobFields {
  employerProfileId: string
  title: string
  jobCategory: string
  industry: string
  department: string | null
  openings: number
  description: string
  responsibilities: string
  requiredSkills: string
  minQualification: string
  preferredQualification: string | null
  experienceLevel: string
  minExperience: number | null
  maxExperience: number | null
  genderPreference: string
  ageRequirement: string | null
  employmentType: AdminEmploymentType
  workMode: AdminWorkMode
  workLocation: string
  state: string
  city: string
  locality: string | null
  salaryType: AdminSalaryType
  minSalary: number | null
  maxSalary: number | null
  showSalary: boolean
  benefits: string | null
  workingDays: string | null
  workingHours: string | null
  applicationDeadline: string
  applicationEmail: string | null
  contactPerson: string
  contactMobile: string
  instructions: string | null
}

export interface AdminJobInput extends AdminJobFields {
  status: 'DRAFT' | 'PENDING_REVIEW'
}

export interface AdminJobDetails extends AdminJobFields {
  id: string
  status: AdminJobStatus
}

export interface AdminJobQuery {
  title?: string
  keyword?: string
  industry?: string
  status?: AdminJobStatus
  employmentType?: AdminEmploymentType
  location?: string
  postedDate?: string
  sortBy: 'newest' | 'oldest' | 'title'
}

export async function getAdminJobs(
  query: AdminJobQuery,
  signal?: AbortSignal,
): Promise<AdminJobRecord[]> {
  const searchParams = new URLSearchParams()
  Object.entries(query).forEach(([key, value]) => {
    if (value) searchParams.set(key, value)
  })

  return apiRequest<AdminJobRecord[]>(
    `/admin/jobs?${searchParams.toString()}`,
    { signal },
  )
}

export function getAdminJobStatistics(
  signal?: AbortSignal,
): Promise<AdminJobStatistics> {
  return apiRequest<AdminJobStatistics>('/admin/jobs/stats', { signal })
}

export function getAdminJobEmployers(
  signal?: AbortSignal,
  search?: string,
): Promise<AdminJobEmployer[]> {
  const params = new URLSearchParams()
  const trimmed = search?.trim()
  if (trimmed) params.set('search', trimmed)
  const query = params.toString()
  return apiRequest<AdminJobEmployer[]>(
    `/admin/jobs/employers${query ? `?${query}` : ''}`,
    { signal },
  )
}

export function createAdminJob(input: AdminJobInput): Promise<AdminJobRecord> {
  return apiRequest<AdminJobRecord>('/admin/jobs', {
    method: 'POST',
    body: input,
  })
}

export function getAdminJob(
  id: string,
  signal?: AbortSignal,
): Promise<AdminJobDetails> {
  return apiRequest<AdminJobDetails>(`/admin/jobs/${encodeURIComponent(id)}`, {
    signal,
  })
}

export function updateAdminJob(
  id: string,
  input: AdminJobFields,
): Promise<AdminJobRecord> {
  return apiRequest<AdminJobRecord>(`/admin/jobs/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: input,
  })
}

export function updateAdminJobStatus(
  id: string,
  status: AdminJobStatus,
): Promise<AdminJobRecord> {
  return apiRequest<AdminJobRecord>(
    `/admin/jobs/${encodeURIComponent(id)}/status`,
    { method: 'PATCH', body: { status } },
  )
}
