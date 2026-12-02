import { Prisma } from '../generated/prisma/client.js'
import { EmployerStatus } from '../generated/prisma/enums.js'
import { prisma } from '../config/prisma.js'
import { HttpError } from '../utils/http-error.js'
import {
  toAdminEmploymentType,
  toAdminJobStatus,
  type AdminJobRecord,
} from '../types/adminJobs.types.js'
import type { CreateEmployerJobInput } from '../validators/adminJobs.validator.js'
import { createAdminJob } from './adminJobs.service.js'

const employerJobInclude = {
  employerProfile: { select: { companyName: true } },
  _count: { select: { applications: true } },
} satisfies Prisma.JobInclude

type EmployerJobWithDetails = Prisma.JobGetPayload<{
  include: typeof employerJobInclude
}>

function toEmployerJob(job: EmployerJobWithDetails): AdminJobRecord {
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

async function getActiveEmployerProfileId(userId: string): Promise<string> {
  const profile = await prisma.employerProfile.findUnique({
    where: { userId },
    select: { id: true, status: true },
  })
  if (!profile) {
    throw new HttpError(404, 'EMPLOYER_PROFILE_NOT_FOUND', 'Employer profile was not found.')
  }
  if (profile.status !== EmployerStatus.ACTIVE) {
    throw new HttpError(
      403,
      'EMPLOYER_NOT_ACTIVE',
      'Your employer account must be activated before you can post jobs.',
    )
  }
  return profile.id
}

export async function listEmployerJobs(userId: string): Promise<AdminJobRecord[]> {
  const employerProfileId = await getActiveEmployerProfileId(userId)
  const jobs = await prisma.job.findMany({
    where: { employerProfileId },
    include: employerJobInclude,
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
  })
  return jobs.map(toEmployerJob)
}

export async function createEmployerJob(
  userId: string,
  input: CreateEmployerJobInput,
): Promise<AdminJobRecord> {
  const employerProfileId = await getActiveEmployerProfileId(userId)
  return createAdminJob({ ...input, employerProfileId })
}
