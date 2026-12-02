import {
  Building2,
  Factory,
  GraduationCap,
  UserCheck,
  Users,
  Wallet,
  type LucideIcon,
} from 'lucide-react'
import corporateIndustryImage from '../assets/industries/corporate.jpg'
import serviceFallbackImage from '../assets/services-team.jpg'
import { INDUSTRIES_DATA } from '../data/industries'
import { SERVICES_DATA } from '../data/services'
import type { PublicIndustryRecord, PublicServiceRecord } from '../services/publicCatalog'
import type { Industry } from '../types/industry'
import type { Service } from '../types/service'

const serviceIcons: Record<string, LucideIcon> = {
  Users,
  UserCheck,
  Wallet,
  Building2,
  GraduationCap,
  Factory,
}

const knownServices = new Map(SERVICES_DATA.map((service) => [service.id, service]))
const knownIndustries = new Map(INDUSTRIES_DATA.map((industry) => [industry.id, industry]))

export function toServiceCard(service: PublicServiceRecord): Service {
  const knownService = knownServices.get(service.slug)
  const Icon = serviceIcons[service.iconName] ?? Users

  return {
    id: service.slug,
    title: service.name,
    description: service.shortDescription,
    icon: Icon,
    to: `/services-industries#${encodeURIComponent(service.slug)}`,
    useAccent: knownService?.useAccent,
    image: knownService?.image ?? serviceFallbackImage,
    imageAlt: knownService?.imageAlt ?? `${service.name} service`,
  }
}

export function toIndustryCard(industry: PublicIndustryRecord): Industry {
  const knownIndustry =
    knownIndustries.get(industry.slug) ??
    INDUSTRIES_DATA.find(
      (item) => item.name.toLowerCase() === industry.name.toLowerCase(),
    )

  return {
    id: industry.slug,
    name: industry.name,
    queryValue: knownIndustry?.queryValue ?? industry.name,
    description: industry.description,
    exampleRoles: industry.exampleRoles,
    image: knownIndustry?.image ?? corporateIndustryImage,
    imageAlt: knownIndustry?.imageAlt ?? industry.name,
  }
}
