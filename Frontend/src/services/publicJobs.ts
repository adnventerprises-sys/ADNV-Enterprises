import { apiRequest } from './api'
import type { Job } from '../types/job'

interface PublicJobRecord {
  id: string
  title: string
  companyName: string
  location: string
  industry: string
  employmentType: string
  workMode: string
  experience: string
  qualification: string
  openings: number
  salary: string
  description: string
  shortDescription: string
  responsibilities: string[]
  skills: string[]
  benefits: string[]
  applicationDeadline: string
  postedDate: string
  isFeatured: boolean
}

export interface PublicJobListResponse {
  jobs: PublicJobRecord[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

export interface PublicJobFilters {
  keyword?: string
  location?: string
  industry?: string
  employmentType?: string
  experience?: string
  qualification?: string
  sortBy?: 'latest' | 'featured' | 'title-asc' | 'salary-asc' | 'salary-desc'
  page?: number
  pageSize?: number
}

export interface JobApplicationInput {
  applicantName: string
  applicantEmail: string
  applicantMobile: string
  currentLocation: string
  dateOfBirth?: string | null
  gender?: string | null
  qualification: string
  specialization?: string | null
  institution?: string | null
  graduationYear?: number | null
  experienceLevel: string
  totalExperience?: string | null
  previousEmployer?: string | null
  previousRole?: string | null
  skills: string[]
  coverLetter?: string | null
  resume: {
    fileName: string
    contentType: string
    dataBase64: string
  }
  consentAccepted: true
}

function toJob(record: PublicJobRecord): Job {
  return {
    id: record.id,
    title: record.title,
    companyLabel: record.companyName,
    industry: record.industry,
    location: record.location,
    salary: record.salary,
    qualification: record.qualification,
    experience: record.experience,
    jobType: record.employmentType,
    postedDate: new Date(record.postedDate).toLocaleDateString('en-IN'),
    isFeatured: record.isFeatured,
    shortDescription: record.shortDescription,
    description: record.description,
    responsibilities: record.responsibilities,
    skills: record.skills,
    benefits: record.benefits,
    workMode: record.workMode,
    applicationDeadline: record.applicationDeadline,
    openings: record.openings,
  }
}

export async function listPublicJobs(
  filters: PublicJobFilters = {},
  signal?: AbortSignal,
): Promise<{ jobs: Job[]; total: number; totalPages: number }> {
  const params = new URLSearchParams()
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== '') params.set(key, String(value))
  })
  const query = params.toString()
  const response = await apiRequest<PublicJobListResponse>(
    `/public/jobs${query ? `?${query}` : ''}`,
    { authenticated: false, ...(signal ? { signal } : {}) },
  )
  return {
    jobs: response.jobs.map(toJob),
    total: response.total,
    totalPages: response.totalPages,
  }
}

export async function getPublicJob(id: string, signal?: AbortSignal): Promise<Job> {
  const response = await apiRequest<PublicJobRecord>(
    `/public/jobs/${encodeURIComponent(id)}`,
    { authenticated: false, ...(signal ? { signal } : {}) },
  )
  return toJob(response)
}

export function submitJobApplication(
  jobId: string,
  input: JobApplicationInput,
): Promise<{
  id: string
  status: string
  emailNotifications: {
    admin: 'sent' | 'not_configured' | 'failed'
    employer: 'sent' | 'not_configured' | 'failed'
    candidate: 'sent' | 'not_configured' | 'failed'
  }
}> {
  return apiRequest<{
    id: string
    status: string
    emailNotifications: {
      admin: 'sent' | 'not_configured' | 'failed'
      employer: 'sent' | 'not_configured' | 'failed'
      candidate: 'sent' | 'not_configured' | 'failed'
    }
  }>(`/public/jobs/${encodeURIComponent(jobId)}/applications`, {
    method: 'POST',
    body: input,
    authAs: 'candidate',
  })
}

export function getCandidateSavedJobs(): Promise<string[]> {
  return apiRequest<string[]>('/candidate/saved-jobs', { authAs: 'candidate' })
}

export function addCandidateSavedJob(jobId: string): Promise<{ saved: true }> {
  return apiRequest<{ saved: true }>(`/candidate/saved-jobs/${encodeURIComponent(jobId)}`, {
    method: 'POST',
    authAs: 'candidate',
  })
}

export function deleteCandidateSavedJob(jobId: string): Promise<{ removed: true }> {
  return apiRequest<{ removed: true }>(`/candidate/saved-jobs/${encodeURIComponent(jobId)}`, {
    method: 'DELETE',
    authAs: 'candidate',
  })
}
