import { apiRequest } from './api'

export interface IndustryRecord {
  id: string
  name: string
  slug: string
  description: string
  iconName: string
  imageUrl: string | null
  exampleRoles: string[]
  displayOrder: number
  status: 'Active' | 'Inactive'
  createdAt: string
  updatedAt: string
}

export interface IndustryInput {
  name: string
  slug: string
  description: string
  iconName: string
  imageUrl: string | null
  exampleRoles: string[]
  displayOrder: number
  status: 'Active' | 'Inactive'
}

export interface IndustryStatistics {
  totalIndustries: number
  activeIndustries: number
  inactiveIndustries: number
  industriesWithJobCategories: number
}

export interface IndustryQuery {
  search?: string
  status?: 'Active' | 'Inactive'
  sortBy: 'name' | 'displayOrder'
}

export async function getIndustries(
  query: IndustryQuery,
  signal?: AbortSignal,
): Promise<IndustryRecord[]> {
  const searchParams = new URLSearchParams()
  if (query.search) searchParams.set('search', query.search)
  if (query.status) searchParams.set('status', query.status)
  searchParams.set('sortBy', query.sortBy)

  return apiRequest<IndustryRecord[]>(
    `/admin/industries?${searchParams.toString()}`,
    { signal },
  )
}

export function getIndustryStatistics(signal?: AbortSignal): Promise<IndustryStatistics> {
  return apiRequest<IndustryStatistics>('/admin/industries/stats', { signal })
}

export function createIndustry(input: IndustryInput): Promise<IndustryRecord> {
  return apiRequest<IndustryRecord>('/admin/industries', {
    method: 'POST',
    body: input,
  })
}

export function updateIndustry(
  id: string,
  input: IndustryInput,
): Promise<IndustryRecord> {
  return apiRequest<IndustryRecord>(`/admin/industries/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: input,
  })
}

export function updateIndustryStatus(
  id: string,
  status: IndustryInput['status'],
): Promise<IndustryRecord> {
  return apiRequest<IndustryRecord>(
    `/admin/industries/${encodeURIComponent(id)}/status`,
    { method: 'PATCH', body: { status } },
  )
}

export function deleteIndustry(
  id: string,
): Promise<{ id: string; deleted: true }> {
  return apiRequest<{ id: string; deleted: true }>(
    `/admin/industries/${encodeURIComponent(id)}`,
    { method: 'DELETE' },
  )
}
