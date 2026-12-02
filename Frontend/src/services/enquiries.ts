import { apiRequest } from './api'
import type {
  AdminEnquiryRecord,
  AdminEnquiryStatus,
} from '../components/admin/EnquiryDetailsModal'

export type EnquiryTypeValue =
  | 'JOB_SEEKER'
  | 'EMPLOYER'
  | 'RECRUITMENT_SERVICES'
  | 'GENERAL_ENQUIRY'

export interface PublicEnquiryInput {
  fullName: string
  email: string
  mobile: string
  enquiryType: EnquiryTypeValue
  subject: string
  message: string
  consentAccepted: true
}

export interface EnquiryFilters {
  name?: string
  email?: string
  subject?: string
  enquiryType?: EnquiryTypeValue
  status?: string
  date?: string
  sort: 'newest' | 'oldest'
}

export interface EnquiryStatistics {
  totalEnquiries: number
  newEnquiries: number
  inProgress: number
  resolved: number
}

const typeToApi: Record<string, EnquiryTypeValue> = {
  'Job Seeker': 'JOB_SEEKER',
  Employer: 'EMPLOYER',
  'Job Seeker Enquiry': 'JOB_SEEKER',
  'Employer Enquiry': 'EMPLOYER',
  'Recruitment Services': 'RECRUITMENT_SERVICES',
  'General Enquiry': 'GENERAL_ENQUIRY',
}

const statusToApi: Record<AdminEnquiryStatus, string> = {
  New: 'NEW',
  'In Progress': 'IN_PROGRESS',
  'Awaiting Response': 'AWAITING_RESPONSE',
  Resolved: 'RESOLVED',
  Closed: 'CLOSED',
}

export function enquiryTypeValue(label: string): EnquiryTypeValue | undefined {
  return typeToApi[label]
}

export function submitPublicEnquiry(
  input: PublicEnquiryInput,
): Promise<{ id: string; status: 'NEW' }> {
  return apiRequest('/public/enquiries', {
    method: 'POST',
    body: input,
    authenticated: false,
  })
}

function buildQuery(filters: EnquiryFilters): string {
  const params = new URLSearchParams()
  Object.entries(filters).forEach(([key, value]) => {
    if (!value) return
    params.set(
      key,
      key === 'status'
        ? statusToApi[value as AdminEnquiryStatus] ?? value
        : value,
    )
  })
  return params.toString()
}

export function getAdminEnquiries(
  filters: EnquiryFilters,
  signal?: AbortSignal,
): Promise<{ enquiries: AdminEnquiryRecord[]; total: number }> {
  const query = buildQuery(filters)
  return apiRequest(`/admin/enquiries${query ? `?${query}` : ''}`, {
    ...(signal ? { signal } : {}),
  })
}

export function getAdminEnquiryStatistics(
  signal?: AbortSignal,
): Promise<EnquiryStatistics> {
  return apiRequest('/admin/enquiries/stats', {
    ...(signal ? { signal } : {}),
  })
}

export function getAdminEnquiry(
  id: string,
  signal?: AbortSignal,
): Promise<AdminEnquiryRecord> {
  return apiRequest(`/admin/enquiries/${encodeURIComponent(id)}`, {
    ...(signal ? { signal } : {}),
  })
}

export function updateAdminEnquiry(
  id: string,
  input: {
    status?: AdminEnquiryStatus
    internalNotes?: string
    responseNotes?: string
  },
): Promise<AdminEnquiryRecord> {
  return apiRequest(`/admin/enquiries/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: {
      ...(input.status ? { status: statusToApi[input.status] } : {}),
      ...(input.internalNotes !== undefined
        ? { internalNotes: input.internalNotes }
        : {}),
      ...(input.responseNotes !== undefined
        ? { responseNotes: input.responseNotes }
        : {}),
    },
  })
}
