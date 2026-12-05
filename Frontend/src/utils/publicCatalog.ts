import {
  Building2,
  Factory,
  GraduationCap,
  UserCheck,
  Users,
  Wallet,
  type LucideIcon,
} from 'lucide-react'
import bpoImg from '../assets/industries/bpo.jpg'
import chemicalImg from '../assets/industries/chemical.jpg'
import corporateIndustryImage from '../assets/industries/corporate.jpg'
import manufacturingImg from '../assets/industries/manufacturing.jpg'
import pharmaImg from '../assets/industries/pharma.jpg'
import renewableImg from '../assets/industries/renewable-energy.jpg'
import heroRecruitmentImg from '../assets/hero-recruitment.jpg'
import serviceFallbackImage from '../assets/services-team.jpg'
import apprenticeImg from '../assets/services/apprentice-recruitment.jpg'
import automotiveImg from '../assets/services/automotive-industry.jpg'
import campusImg from '../assets/services/campus-recruitment.jpg'
import industrySpecificImg from '../assets/services/industry-specific-recruitment.jpg'
import manpowerImg from '../assets/services/manpower-outsourcing.jpg'
import payrollImg from '../assets/services/payroll-staffing.jpg'
import permanentImg from '../assets/services/permanent-recruitment.jpg'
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

const serviceImagesByIcon: Record<string, string> = {
  Users: permanentImg,
  UserCheck: serviceFallbackImage,
  Wallet: payrollImg,
  Building2: manpowerImg,
  GraduationCap: apprenticeImg,
  Factory: industrySpecificImg,
}

const industryImagesByIcon: Record<string, string> = {
  Pill: pharmaImg,
  FlaskConical: chemicalImg,
  Factory: manufacturingImg,
  Headphones: bpoImg,
  Briefcase: corporateIndustryImage,
  Building2: heroRecruitmentImg,
}

const knownServices = new Map(SERVICES_DATA.map((service) => [service.id, service]))
const knownIndustries = new Map(INDUSTRIES_DATA.map((industry) => [industry.id, industry]))

const SERVICE_KEYWORD_IMAGES: Array<[RegExp, string]> = [
  [/auto(mo|ma)tive|vehicle/, automotiveImg],
  [/campus|graduate|fresher|college/, campusImg],
  [/bpo|voice|customer support|telecalling|call center/, bpoImg],
  [/chemical/, chemicalImg],
  [/pharma|pharmacy|medicine|healthcare/, pharmaImg],
  [/payroll|salary/, payrollImg],
  [/manpower|outsourc/, manpowerImg],
  [/apprentice|naps|trainee/, apprenticeImg],
  [/permanent|executive/, permanentImg],
  [/contract|temporary/, serviceFallbackImage],
  [/non[- ]?it|corporate|\bhr\b|office|admin/, corporateIndustryImage],
  [/renewable|solar|wind|energy/, renewableImg],
  [/manufacturing|plant|factory/, manufacturingImg],
  [/industry/, industrySpecificImg],
]

const INDUSTRY_KEYWORD_IMAGES: Array<[RegExp, string]> = [
  [/renewable|solar|wind|energy/, renewableImg],
  [/auto(mo|ma)tive|vehicle/, automotiveImg],
  [/chemical/, chemicalImg],
  [/pharma|pharmacy|healthcare/, pharmaImg],
  [/bpo|support|outsourc/, bpoImg],
  [/manufacturing|factory|production/, manufacturingImg],
  [/non[- ]?it|corporate|\bhr\b/, corporateIndustryImage],
]

function matchKeywordImage(
  text: string,
  rules: Array<[RegExp, string]>,
): string | undefined {
  const normalized = text.toLowerCase()
  return rules.find(([pattern]) => pattern.test(normalized))?.[1]
}

export function getDefaultServiceImage(service: {
  slug?: string
  name?: string
  iconName?: string
}): string {
  const slug = service.slug?.trim().toLowerCase() ?? ''
  const known = knownServices.get(slug)
  if (known) return known.image

  const keywordMatch = matchKeywordImage(
    `${slug} ${service.name ?? ''}`,
    SERVICE_KEYWORD_IMAGES,
  )
  if (keywordMatch) return keywordMatch

  return (service.iconName && serviceImagesByIcon[service.iconName]) || serviceFallbackImage
}

export function getDefaultIndustryImage(industry: {
  slug?: string
  name?: string
  iconName?: string
}): string {
  const slug = industry.slug?.trim().toLowerCase() ?? ''
  const name = industry.name?.trim().toLowerCase() ?? ''
  const known =
    knownIndustries.get(slug) ??
    INDUSTRIES_DATA.find((item) => item.name.toLowerCase() === name)
  if (known) return known.image

  const keywordMatch = matchKeywordImage(
    `${slug} ${industry.name ?? ''}`,
    INDUSTRY_KEYWORD_IMAGES,
  )
  if (keywordMatch) return keywordMatch

  return (
    (industry.iconName && industryImagesByIcon[industry.iconName]) ||
    corporateIndustryImage
  )
}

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
    image: service.imageUrl || getDefaultServiceImage(service),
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
    image: industry.imageUrl || getDefaultIndustryImage(industry),
    imageAlt: knownIndustry?.imageAlt ?? industry.name,
  }
}
