import type { Industry as PrismaIndustry } from '../generated/prisma/client.js'

export type IndustryStatus = 'Active' | 'Inactive'

export interface IndustryResponse {
  id: string
  name: string
  slug: string
  description: string
  iconName: string
  imageUrl: string | null
  exampleRoles: string[]
  displayOrder: number
  status: IndustryStatus
  createdAt: string
  updatedAt: string
}

export interface IndustryStatistics {
  totalIndustries: number
  activeIndustries: number
  inactiveIndustries: number
  industriesWithJobCategories: number
}

export interface DataResponse<T> {
  data: T
}

export function toIndustryResponse(industry: PrismaIndustry): IndustryResponse {
  return {
    id: industry.id,
    name: industry.name,
    slug: industry.slug,
    description: industry.description,
    iconName: industry.iconName,
    imageUrl: industry.imageUrl ?? null,
    exampleRoles: industry.exampleRoles,
    displayOrder: industry.displayOrder,
    status: industry.status === 'ACTIVE' ? 'Active' : 'Inactive',
    createdAt: industry.createdAt.toISOString(),
    updatedAt: industry.updatedAt.toISOString(),
  }
}
