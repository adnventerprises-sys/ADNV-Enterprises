import type { Service as PrismaService } from '../generated/prisma/client.js'

export type ServiceStatus = 'Active' | 'Inactive'

export interface ServiceResponse {
  id: string
  name: string
  slug: string
  shortDescription: string
  fullDescription: string
  iconName: string
  imageUrl: string | null
  displayOrder: number
  status: ServiceStatus
  createdAt: string
  updatedAt: string
}

export interface ServiceStatistics {
  totalServices: number
  activeServices: number
  inactiveServices: number
  displayedServices: number
}

export interface ServiceDataResponse<T> {
  data: T
}

export function toServiceResponse(service: PrismaService): ServiceResponse {
  return {
    id: service.id,
    name: service.name,
    slug: service.slug,
    shortDescription: service.shortDescription,
    fullDescription: service.fullDescription ?? service.shortDescription,
    iconName: service.iconName,
    imageUrl: service.imageUrl ?? null,
    displayOrder: service.displayOrder,
    status: service.status === 'ACTIVE' ? 'Active' : 'Inactive',
    createdAt: service.createdAt.toISOString(),
    updatedAt: service.updatedAt.toISOString(),
  }
}
