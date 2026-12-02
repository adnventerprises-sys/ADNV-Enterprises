import { EmploymentType, JobStatus, SalaryType, WorkMode } from '../generated/prisma/enums.js'
import type { Prisma } from '../generated/prisma/client.js'
import { prisma } from '../config/prisma.js'
import { HttpError } from '../utils/http-error.js'
import type {
  PublicApplicationInput,
  PublicJobListResponse,
  PublicJobRecord,
} from '../types/publicJobs.types.js'
import { storeResume } from './resumeStorage.service.js'
import { sendApplicationEmails } from './applicationEmail.service.js'
import type { EmailDeliveryStatus } from './applicationEmail.service.js'

function publicJobWhere(): Prisma.JobWhereInput {
  return {
    status: JobStatus.ACTIVE,
    applicationDeadline: { gte: utcToday() },
  }
}

function utcToday(): Date {
  const today = new Date()
  today.setUTCHours(0, 0, 0, 0)
  return today
}

function splitList(value: string | null | undefined): string[] {
  return value
    ?.split(/[,;\n]+/)
    .map((item) => item.trim())
    .filter(Boolean) ?? []
}

function employmentTypeLabel(value: EmploymentType): string {
  return {
    [EmploymentType.FULL_TIME]: 'Full-time',
    [EmploymentType.PART_TIME]: 'Part-time',
    [EmploymentType.CONTRACT]: 'Contract',
    [EmploymentType.APPRENTICESHIP]: 'Apprenticeship',
    [EmploymentType.TEMPORARY]: 'Temporary',
  }[value]
}

function workModeLabel(value: WorkMode): string {
  return {
    [WorkMode.ON_SITE]: 'On-site',
    [WorkMode.HYBRID]: 'Hybrid',
    [WorkMode.REMOTE]: 'Remote',
  }[value]
}

function formatSalary(job: {
  minSalary: Prisma.Decimal | null
  maxSalary: Prisma.Decimal | null
  salaryType: SalaryType
  showSalary: boolean
}): string {
  if (!job.showSalary) return 'Salary not disclosed'
  if (job.salaryType === SalaryType.NEGOTIABLE) return 'Negotiable'

  const formatAmount = (value: Prisma.Decimal) =>
    new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(Number(value))
  const period = job.salaryType === SalaryType.ANNUAL ? 'year' : 'month'
  const min = job.minSalary ? formatAmount(job.minSalary) : null
  const max = job.maxSalary ? formatAmount(job.maxSalary) : null

  if (min && max) return `₹${min}–₹${max} / ${period}`
  if (min) return `From ₹${min} / ${period}`
  if (max) return `Up to ₹${max} / ${period}`
  return 'Salary not disclosed'
}

export function toPublicJob(job: {
  id: string
  title: string
  jobCategory: string
  industry: string
  openings: number
  description: string
  responsibilities: string
  requiredSkills: string
  minQualification: string
  experienceLevel: string
  employmentType: EmploymentType
  workMode: WorkMode
  workLocation: string
  city: string
  state: string
  salaryType: SalaryType
  minSalary: Prisma.Decimal | null
  maxSalary: Prisma.Decimal | null
  showSalary: boolean
  benefits: string | null
  applicationDeadline: Date
  isFeatured: boolean
  createdAt: Date
  employerProfile: { companyName: string; companyLocation: string }
}): PublicJobRecord {
  const description = job.description.trim()
  return {
    id: job.id,
    title: job.title,
    companyName: job.employerProfile.companyName,
    companyLocation: job.employerProfile.companyLocation,
    location: [job.city, job.state].filter(Boolean).join(', ') || job.workLocation,
    industry: job.industry,
    category: job.jobCategory,
    employmentType: employmentTypeLabel(job.employmentType),
    workMode: workModeLabel(job.workMode),
    experience: job.experienceLevel,
    qualification: job.minQualification,
    openings: job.openings,
    salary: formatSalary(job),
    description,
    shortDescription:
      description.length > 180 ? `${description.slice(0, 177).trimEnd()}…` : description,
    responsibilities: splitList(job.responsibilities),
    skills: splitList(job.requiredSkills),
    benefits: splitList(job.benefits),
    applicationDeadline: job.applicationDeadline.toISOString().slice(0, 10),
    postedDate: job.createdAt.toISOString(),
    isFeatured: job.isFeatured,
  }
}

function getLocationFilter(location: string): Prisma.JobWhereInput | undefined {
  const normalized = location.trim()
  if (!normalized) return undefined

  if (normalized.toLowerCase() === 'other') {
    const knownLocations = ['Hyderabad', 'Kukatpally', 'Madhapur', 'Gachibowli']
    return {
      NOT: {
        OR: knownLocations.flatMap((knownLocation) => [
          { workLocation: { contains: knownLocation, mode: 'insensitive' as const } },
          { city: { contains: knownLocation, mode: 'insensitive' as const } },
          { locality: { contains: knownLocation, mode: 'insensitive' as const } },
        ]),
      },
    }
  }

  return {
    OR: [
      { workLocation: { contains: normalized, mode: 'insensitive' } },
      { city: { contains: normalized, mode: 'insensitive' } },
      { state: { contains: normalized, mode: 'insensitive' } },
      { locality: { contains: normalized, mode: 'insensitive' } },
    ],
  }
}

export async function listPublicJobs(query: {
  keyword?: string
  location?: string
  industry?: string
  employmentType?: string
  experience?: string
  qualification?: string
  sortBy: 'latest' | 'featured' | 'title-asc' | 'salary-asc' | 'salary-desc'
  page: number
  pageSize: number
}): Promise<PublicJobListResponse> {
  const keyword = query.keyword?.trim()
  const filters: Prisma.JobWhereInput[] = []
  if (keyword) {
    filters.push({
          OR: [
            { title: { contains: keyword, mode: 'insensitive' } },
            { description: { contains: keyword, mode: 'insensitive' } },
            { industry: { contains: keyword, mode: 'insensitive' } },
            { jobCategory: { contains: keyword, mode: 'insensitive' } },
            { requiredSkills: { contains: keyword, mode: 'insensitive' } },
            { employerProfile: { companyName: { contains: keyword, mode: 'insensitive' } } },
          ],
        })
  }
  const locationFilter = query.location ? getLocationFilter(query.location) : undefined
  if (locationFilter) filters.push(locationFilter)
  if (query.industry) {
    filters.push({
      industry: {
        contains: query.industry.replace(' and ', ' & '),
        mode: 'insensitive',
      },
    })
  }
  if (query.employmentType) {
    filters.push({ employmentType: mapEmploymentTypeFilter(query.employmentType) })
  }
  if (query.experience) {
    filters.push({
      experienceLevel: { contains: query.experience, mode: 'insensitive' },
    })
  }
  if (query.qualification) {
    filters.push({
      minQualification: { contains: query.qualification, mode: 'insensitive' },
    })
  }
  const where: Prisma.JobWhereInput = {
    ...publicJobWhere(),
    ...(filters.length > 0 ? { AND: filters } : {}),
  }

  const orderBy: Prisma.JobOrderByWithRelationInput[] =
    query.sortBy === 'title-asc'
      ? [{ title: 'asc' }, { createdAt: 'desc' }]
      : query.sortBy === 'featured'
        ? [{ isFeatured: 'desc' }, { createdAt: 'desc' }]
        : query.sortBy === 'salary-asc'
          ? [{ minSalary: { sort: 'asc', nulls: 'last' } }, { createdAt: 'desc' }]
          : query.sortBy === 'salary-desc'
            ? [{ minSalary: { sort: 'desc', nulls: 'last' } }, { createdAt: 'desc' }]
            : [{ createdAt: 'desc' }]

  const [total, records] = await prisma.$transaction([
    prisma.job.count({ where }),
    prisma.job.findMany({
      where,
      include: { employerProfile: { select: { companyName: true, companyLocation: true } } },
      orderBy,
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
    }),
  ])
  return {
    jobs: records.map(toPublicJob),
    total,
    page: query.page,
    pageSize: query.pageSize,
    totalPages: Math.ceil(total / query.pageSize),
  }
}

function mapEmploymentTypeFilter(value: string): EmploymentType {
  const normalized = value.toLowerCase().replace(/[\s_-]/g, '')
  const values: Record<string, EmploymentType> = {
    fulltime: EmploymentType.FULL_TIME,
    parttime: EmploymentType.PART_TIME,
    contract: EmploymentType.CONTRACT,
    internship: EmploymentType.APPRENTICESHIP,
    apprenticeship: EmploymentType.APPRENTICESHIP,
    temporary: EmploymentType.TEMPORARY,
  }
  const employmentType = values[normalized]
  if (!employmentType) {
    throw new HttpError(400, 'INVALID_EMPLOYMENT_TYPE', 'The employment type filter is invalid.')
  }
  return employmentType
}

export async function getPublicJob(jobId: string): Promise<PublicJobRecord> {
  const job = await prisma.job.findFirst({
    where: { ...publicJobWhere(), id: jobId },
    include: { employerProfile: { select: { companyName: true, companyLocation: true } } },
  })
  if (!job) {
    throw new HttpError(404, 'JOB_NOT_FOUND', 'This job is no longer available.')
  }
  return toPublicJob(job)
}

const genderMap = {
  Male: 'MALE',
  Female: 'FEMALE',
  Other: 'OTHER',
  'Prefer not to say': 'PREFER_NOT_TO_SAY',
} as const

export async function createPublicApplication(
  jobId: string,
  input: PublicApplicationInput,
  candidateUserId?: string,
): Promise<{
  id: string
  status: 'NEW'
  emailNotifications: {
    admin: EmailDeliveryStatus
    employer: EmailDeliveryStatus
    candidate: EmailDeliveryStatus
  }
}> {
  const job = await prisma.job.findFirst({
    where: { ...publicJobWhere(), id: jobId },
    select: {
      id: true,
      title: true,
      applicationEmail: true,
      employerProfile: {
        select: {
          companyName: true,
          user: { select: { email: true } },
        },
      },
    },
  })
  if (!job) {
    throw new HttpError(404, 'JOB_NOT_AVAILABLE', 'This job is no longer accepting applications.')
  }

  const candidateProfile = candidateUserId
    ? await prisma.candidateProfile.findUnique({
        where: { userId: candidateUserId },
        select: { id: true },
      })
    : null
  if (candidateUserId && !candidateProfile) {
    throw new HttpError(
      404,
      'CANDIDATE_PROFILE_NOT_FOUND',
      'Candidate profile was not found.',
    )
  }

  const resume = await storeResume(input.resume)
  let application: { id: string; status: string }
  try {
    application = await prisma.jobApplication.create({
      data: {
        jobId,
        ...(candidateProfile ? { candidateProfileId: candidateProfile.id } : {}),
        applicantName: input.applicantName,
        applicantEmail: input.applicantEmail,
        applicantMobile: input.applicantMobile,
        currentLocation: input.currentLocation,
        dateOfBirth: input.dateOfBirth ? new Date(input.dateOfBirth) : null,
        gender: input.gender ? genderMap[input.gender] : null,
        qualification: input.qualification,
        specialization: input.specialization ?? null,
        institution: input.institution ?? null,
        graduationYear: input.graduationYear ?? null,
        experienceLevel: input.experienceLevel,
        totalExperience: input.totalExperience ?? null,
        previousEmployer: input.previousEmployer ?? null,
        previousRole: input.previousRole ?? null,
        skills: input.skills.join(', '),
        coverLetter: input.coverLetter ?? null,
        resumeObjectKey: resume.objectKey,
        resumeFileName: resume.fileName,
        resumeContentType: resume.contentType,
        resumeSizeBytes: resume.sizeBytes,
        consentAcceptedAt: new Date(),
      },
      select: { id: true, status: true },
    })
  } catch (error) {
    await resume.remove()
    throw error
  }

  const emailNotifications = await sendApplicationEmails({
    applicationId: application.id,
    jobTitle: job.title,
    companyName: job.employerProfile.companyName,
    employerEmail: job.applicationEmail?.trim() || job.employerProfile.user.email,
    candidateName: input.applicantName,
    candidateEmail: input.applicantEmail,
    candidateMobile: input.applicantMobile,
    currentLocation: input.currentLocation,
    qualification: input.qualification,
    experienceLevel: input.experienceLevel,
    skills: input.skills,
    resumeObjectKey: resume.objectKey,
    resumeFileName: resume.fileName,
    coverLetter: input.coverLetter ?? null,
  })

  return { id: application.id, status: 'NEW', emailNotifications }
}
