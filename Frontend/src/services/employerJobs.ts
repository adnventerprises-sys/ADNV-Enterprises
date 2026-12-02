import { apiRequest } from './api'
import type { AdminJobFields, AdminJobRecord } from './adminJobs'

export type EmployerJobInput = Omit<AdminJobFields, 'employerProfileId'> & {
  status: 'DRAFT' | 'PENDING_REVIEW'
}

export function getEmployerJobs(signal?: AbortSignal): Promise<AdminJobRecord[]> {
  return apiRequest<AdminJobRecord[]>('/employer/jobs', {
    authAs: 'employer',
    ...(signal ? { signal } : {}),
  })
}

export function createEmployerJob(
  input: EmployerJobInput,
): Promise<AdminJobRecord> {
  return apiRequest<AdminJobRecord>('/employer/jobs', {
    method: 'POST',
    body: input,
    authAs: 'employer',
  })
}
