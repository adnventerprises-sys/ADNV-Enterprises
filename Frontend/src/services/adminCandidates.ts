import { apiRequest } from './api'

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

export function getAdminCandidates(
  signal?: AbortSignal,
): Promise<{ candidates: AdminCandidateRecord[]; total: number }> {
  return apiRequest('/admin/candidates', { signal })
}

export function getAdminCandidateStatistics(
  signal?: AbortSignal,
): Promise<AdminCandidateStatistics> {
  return apiRequest('/admin/candidates/stats', { signal })
}

export function getAdminCandidate(
  id: string,
  signal?: AbortSignal,
): Promise<AdminCandidateRecord> {
  return apiRequest(`/admin/candidates/${encodeURIComponent(id)}`, { signal })
}

export function updateAdminCandidateStatus(
  id: string,
  status: AdminCandidateStatus,
): Promise<AdminCandidateRecord> {
  return apiRequest(`/admin/candidates/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    body: { status },
  })
}
