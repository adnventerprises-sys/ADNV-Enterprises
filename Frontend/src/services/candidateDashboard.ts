import { apiRequest } from './api'

export interface CandidateDashboardSummary {
  candidateName: string
  email: string
  profileStatus: string
  availableJobs: number
  totalApplications: number
  savedJobs: number
  recentApplications: Array<{
    id: string
    jobTitle: string
    companyName: string
    industry: string
    location: string
    status: string
    appliedAt: string
  }>
}

export function getCandidateDashboard(
  signal?: AbortSignal,
): Promise<CandidateDashboardSummary> {
  return apiRequest('/candidate/dashboard', {
    authAs: 'candidate',
    ...(signal ? { signal } : {}),
  })
}
