import { apiRequest } from './api'

export interface PublicServiceRecord {
  id: string
  name: string
  slug: string
  shortDescription: string
  fullDescription: string
  iconName: string
  imageUrl?: string | null
  displayOrder: number
  status: 'Active' | 'Inactive'
}

export interface PublicIndustryRecord {
  id: string
  name: string
  slug: string
  description: string
  iconName: string
  imageUrl?: string | null
  exampleRoles: string[]
  displayOrder: number
  status: 'Active' | 'Inactive'
}

export function getPublicServices(signal?: AbortSignal): Promise<PublicServiceRecord[]> {
  return apiRequest<PublicServiceRecord[]>('/public/catalog/services', {
    signal,
    authenticated: false,
  })
}

export function getPublicIndustries(signal?: AbortSignal): Promise<PublicIndustryRecord[]> {
  return apiRequest<PublicIndustryRecord[]>('/public/catalog/industries', {
    signal,
    authenticated: false,
  })
}
