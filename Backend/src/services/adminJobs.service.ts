import { Prisma } from '../generated/prisma/client.js'
import { EmployerStatus, JobStatus } from '../generated/prisma/enums.js'
import { prisma } from '../config/prisma.js'
import { HttpError } from '../utils/http-error.js'
import type {
  AdminEmployerOption,
  AdminJobDetails,
  AdminJobRecord,
  AdminJobStatistics,
} from '../types/adminJobs.types.js'
import {
  toAdminEmploymentType,
  toAdminJobStatus,
} from '../types/adminJobs.types.js'
import type {
  CreateJobInput,
  EmployerOptionQuery,
  JobListQuery,
  UpdateJobInput,
} from '../validators/adminJobs.validator.js'

const jobInclude = {
  employerProfile: { select: { companyName: true } },
  _count: { select: { applications: true } },
} satisfies Prisma.JobInclude

type JobWithAdminDetails = Prisma.JobGetPayload<{ include: typeof jobInclude }>

function toAdminJob(job: JobWithAdminDetails): AdminJobRecord {
  return {
    id: job.id,
    title: job.title,
    employer: job.employerProfile.companyName,
    industry: job.industry,
    location: job.workLocation,
    employmentType: toAdminEmploymentType(job.employmentType),
    postedDate: job.createdAt.toISOString().slice(0, 10),
    applicationsCount: job._count.applications,
    status: toAdminJobStatus(job.status),
  }
}

function buildJobWhere(query: JobListQuery): Prisma.JobWhereInput {
  const conditions: Prisma.JobWhereInput[] = []

  if (query.title) {
    conditions.push({
      title: { contains: query.title, mode: 'insensitive' },
    })
  }
  if (query.keyword) {
    conditions.push({
      OR: [
        { title: { contains: query.keyword, mode: 'insensitive' } },
        { jobCategory: { contains: query.keyword, mode: 'insensitive' } },
        { industry: { contains: query.keyword, mode: 'insensitive' } },
        { requiredSkills: { contains: query.keyword, mode: 'insensitive' } },
        {
          employerProfile: {
            is: { companyName: { contains: query.keyword, mode: 'insensitive' } },
          },
        },
      ],
    })
  }
  if (query.industry) {
    conditions.push({
      industry: { equals: query.industry, mode: 'insensitive' },
    })
  }
  if (query.status) conditions.push({ status: query.status })
  if (query.employmentType) conditions.push({ employmentType: query.employmentType })
  if (query.location) {
    conditions.push({
      OR: [
        { workLocation: { contains: query.location, mode: 'insensitive' } },
        { city: { contains: query.location, mode: 'insensitive' } },
        { state: { contains: query.location, mode: 'insensitive' } },
      ],
    })
  }
  if (query.postedDate) {
    const start = new Date(`${query.postedDate}T00:00:00.000Z`)
    const end = new Date(start)
    end.setUTCDate(end.getUTCDate() + 1)
    conditions.push({ createdAt: { gte: start, lt: end } })
  }

  return conditions.length > 0 ? { AND: conditions } : {}
}

export async function getAdminJobs(query: JobListQuery): Promise<AdminJobRecord[]> {
  const orderBy: Prisma.JobOrderByWithRelationInput[] =
    query.sortBy === 'title'
      ? [{ title: 'asc' }, { id: 'asc' }]
      : query.sortBy === 'oldest'
        ? [{ createdAt: 'asc' }, { id: 'asc' }]
        : [{ createdAt: 'desc' }, { id: 'desc' }]

  const jobs = await prisma.job.findMany({
    where: buildJobWhere(query),
    include: jobInclude,
    orderBy,
  })
  return jobs.map(toAdminJob)
}

export async function getAdminJobStatistics(): Promise<AdminJobStatistics> {
  const [totalJobs, activeJobs, pendingReviewJobs, closedJobs] = await Promise.all([
    prisma.job.count(),
    prisma.job.count({ where: { status: JobStatus.ACTIVE } }),
    prisma.job.count({ where: { status: JobStatus.PENDING_REVIEW } }),
    prisma.job.count({ where: { status: JobStatus.CLOSED } }),
  ])
  return { totalJobs, activeJobs, pendingReviewJobs, closedJobs }
}

export async function getAdminJobEmployers(
  query: EmployerOptionQuery = {},
): Promise<AdminEmployerOption[]> {
  return prisma.employerProfile.findMany({
    where: {
      status: EmployerStatus.ACTIVE,
      ...(query.search
        ? { companyName: { contains: query.search, mode: 'insensitive' } }
        : {}),
    },
    select: {
      id: true,
      companyName: true,
      companyLocation: true,
      industry: true,
    },
    orderBy: [{ companyName: 'asc' }, { id: 'asc' }],
  })
}

export async function getAdminJob(id: string): Promise<AdminJobDetails> {
  const job = await prisma.job.findUnique({ where: { id } })
  if (!job) {
    throw new HttpError(404, 'JOB_NOT_FOUND', 'Job was not found.')
  }

  return {
    id: job.id,
    employerProfileId: job.employerProfileId,
    title: job.title,
    jobCategory: job.jobCategory,
    industry: job.industry,
    department: job.department,
    openings: job.openings,
    description: job.description,
    responsibilities: job.responsibilities,
    requiredSkills: job.requiredSkills,
    minQualification: job.minQualification,
    preferredQualification: job.preferredQualification,
    experienceLevel: job.experienceLevel,
    minExperience: job.minExperience === null ? null : Number(job.minExperience),
    maxExperience: job.maxExperience === null ? null : Number(job.maxExperience),
    genderPreference: job.genderPreference,
    ageRequirement: job.ageRequirement,
    employmentType: job.employmentType,
    workMode: job.workMode,
    workLocation: job.workLocation,
    state: job.state,
    city: job.city,
    locality: job.locality,
    salaryType: job.salaryType,
    minSalary: job.minSalary === null ? null : Number(job.minSalary),
    maxSalary: job.maxSalary === null ? null : Number(job.maxSalary),
    showSalary: job.showSalary,
    benefits: job.benefits,
    workingDays: job.workingDays,
    workingHours: job.workingHours,
    applicationDeadline: job.applicationDeadline.toISOString().slice(0, 10),
    applicationEmail: job.applicationEmail,
    contactPerson: job.contactPerson,
    contactMobile: job.contactMobile,
    instructions: job.instructions,
    status: job.status,
  }
}

async function ensureActiveEmployer(employerProfileId: string): Promise<void> {
  const employer = await prisma.employerProfile.findFirst({
    where: { id: employerProfileId, status: EmployerStatus.ACTIVE },
    select: { id: true },
  })
  if (!employer) {
    throw new HttpError(
      400,
      'EMPLOYER_UNAVAILABLE',
      'Select an active employer before saving a job.',
    )
  }
}

export async function createAdminJob(input: CreateJobInput): Promise<AdminJobRecord> {
  await ensureActiveEmployer(input.employerProfileId)

  const job = await prisma.job.create({
    data: {
      ...input,
      applicationDeadline: new Date(`${input.applicationDeadline}T00:00:00.000Z`),
    },
    include: jobInclude,
  })
  return toAdminJob(job)
}

export async function updateAdminJob(
  id: string,
  input: UpdateJobInput,
): Promise<AdminJobRecord> {
  await ensureActiveEmployer(input.employerProfileId)
  try {
    const job = await prisma.job.update({
      where: { id },
      data: {
        ...input,
        applicationDeadline: new Date(`${input.applicationDeadline}T00:00:00.000Z`),
      },
      include: jobInclude,
    })
    return toAdminJob(job)
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2025'
    ) {
      throw new HttpError(404, 'JOB_NOT_FOUND', 'Job was not found.')
    }
    throw error
  }
}

export async function setAdminJobStatus(
  id: string,
  status: JobStatus,
): Promise<AdminJobRecord> {
  try {
    const job = await prisma.job.update({
      where: { id },
      data: { status },
      include: jobInclude,
    })
    return toAdminJob(job)
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2025'
    ) {
      throw new HttpError(404, 'JOB_NOT_FOUND', 'Job was not found.')
    }
    throw error
  }
}