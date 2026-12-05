import { apiRequest } from './api'

export interface AdminServiceRecord {
  id: string
  name: string
  slug: string
  shortDescription: string
  fullDescription: string
  iconName: string
  imageUrl: string | null
  displayOrder: number
  status: 'Active' | 'Inactive'
  createdAt: string
  updatedAt: string
}

export interface AdminServiceInput {
  name: string
  slug: string
  shortDescription: string
  fullDescription: string
  iconName: string
  imageUrl: string | null
  displayOrder: number
  status: 'Active' | 'Inactive'
}

export interface AdminServiceStatistics {
  totalServices: number
  activeServices: number
  inactiveServices: number
  displayedServices: number
}

export interface AdminServiceQuery {
  search?: string
  status?: 'Active' | 'Inactive'
  sortBy: 'name' | 'displayOrder'
}

export async function getAdminServices(
  query: AdminServiceQuery,
  signal?: AbortSignal,
): Promise<AdminServiceRecord[]> {
  const searchParams = new URLSearchParams()
  if (query.search) searchParams.set('search', query.search)
  if (query.status) searchParams.set('status', query.status)
  searchParams.set('sortBy', query.sortBy)

  return apiRequest<AdminServiceRecord[]>(
    `/admin/services?${searchParams.toString()}`,
    { signal },
  )
}

export function getAdminServiceStatistics(
  signal?: AbortSignal,
): Promise<AdminServiceStatistics> {
  return apiRequest<AdminServiceStatistics>('/admin/services/stats', { signal })
}

export function createAdminService(
  input: AdminServiceInput,
): Promise<AdminServiceRecord> {
  return apiRequest<AdminServiceRecord>('/admin/services', {
    method: 'POST',
    body: input,
  })
}

export function updateAdminService(
  id: string,
  input: AdminServiceInput,
): Promise<AdminServiceRecord> {
  return apiRequest<AdminServiceRecord>(
    `/admin/services/${encodeURIComponent(id)}`,
    { method: 'PUT', body: input },
  )
}

export function updateAdminServiceStatus(
  id: string,
  status: AdminServiceInput['status'],
): Promise<AdminServiceRecord> {
  return apiRequest<AdminServiceRecord>(
    `/admin/services/${encodeURIComponent(id)}/status`,
    { method: 'PATCH', body: { status } },
  )
}

export function deleteAdminService(
  id: string,
): Promise<{ id: string; deleted: true }> {
  return apiRequest<{ id: string; deleted: true }>(
    `/admin/services/${encodeURIComponent(id)}`,
    { method: 'DELETE' },
  )
}
