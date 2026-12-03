import { Prisma } from '../generated/prisma/client.js'
import { ApplicationStatus } from '../generated/prisma/enums.js'
import { prisma } from '../config/prisma.js'
import { HttpError } from '../utils/http-error.js'
import type {
  AdminApplicationResponse,
  AdminApplicationStatistics,
  AdminApplicationStatusUpdateResponse,
  ApplicationStatusEmailStatus,
} from '../types/adminApplications.types.js'
import type {
  ApplicationListQuery,
  ApplicationStatusInput,
} from '../validators/adminApplications.validator.js'
import { sendApplicationStatusUpdateEmail } from './applicationEmail.service.js'
import { readStoredResume } from './resumeStorage.service.js'

const applicationSelect = {
  id: true,
  applicantName: true,
  applicantEmail: true,
  applicantMobile: true,
  dateOfBirth: true,
  qualification: true,
  specialization: true,
  institution: true,
  graduationYear: true,
  gender: true,
  experienceLevel: true,
  totalExperience: true,
  previousEmployer: true,
  previousRole: true,
  currentLocation: true,
  skills: true,
  coverLetter: true,
  resumeFileName: true,
  status: true,
  createdAt: true,
  job: {
    select: {
      title: true,
      industry: true,
      employmentType: true,
      workLocation: true,
      contactPerson: true,
      employerProfile: { select: { companyName: true } },
    },
  },
} satisfies Prisma.JobApplicationSelect

type ApplicationRecord = Prisma.JobApplicationGetPayload<{
  select: typeof applicationSelect
}>

function toResponse(application: ApplicationRecord): AdminApplicationResponse {
  return {
    id: application.id,
    candidateName: application.applicantName,
    email: application.applicantEmail,
    mobile: application.applicantMobile,
    dateOfBirth: application.dateOfBirth?.toISOString().slice(0, 10) ?? null,
    qualification: application.qualification,
    specialization: application.specialization,
    institution: application.institution,
    graduationYear: application.graduationYear,
    gender: application.gender,
    experience: application.experienceLevel,
    totalExperience: application.totalExperience,
    previousEmployer: application.previousEmployer,
    previousRole: application.previousRole,
    currentLocation: application.currentLocation,
    skills: application.skills
      .split(',')
      .map((skill) => skill.trim())
      .filter(Boolean),
    jobTitle: application.job.title,
    industry: application.job.industry,
    employmentType: application.job.employmentType
      .split('_')
      .map((part) => part[0] + part.slice(1).toLowerCase())
      .join(' '),
    jobLocation: application.job.workLocation,
    companyName: application.job.employerProfile.companyName,
    contactPerson: application.job.contactPerson,
    appliedDate: application.createdAt.toISOString(),
    status: application.status,
    resumeFileName: application.resumeFileName,
    coverLetter: application.coverLetter,
  }
}

function startOfUtcDay(date: string): Date {
  return new Date(`${date}T00:00:00.000Z`)
}

function startOfNextUtcDay(date: string): Date {
  const nextDay = startOfUtcDay(date)
  nextDay.setUTCDate(nextDay.getUTCDate() + 1)
  return nextDay
}

function createWhere(query: ApplicationListQuery): Prisma.JobApplicationWhereInput {
  const from = query.dateFrom ? startOfUtcDay(query.dateFrom) : undefined
  const before = query.dateTo ? startOfNextUtcDay(query.dateTo) : undefined
  const jobWhere: Prisma.JobWhereInput = {
    ...(query.job
      ? { title: { contains: query.job, mode: 'insensitive' } }
      : {}),
    ...(query.company
      ? {
          employerProfile: {
            is: {
              companyName: { contains: query.company, mode: 'insensitive' },
            },
          },
        }
      : {}),
    ...(query.industry
      ? { industry: { equals: query.industry, mode: 'insensitive' } }
      : {}),
    ...(query.location
      ? { workLocation: { contains: query.location, mode: 'insensitive' } }
      : {}),
  }
  const hasJobFilters = Object.keys(jobWhere).length > 0

  return {
    ...(query.candidate
      ? { applicantName: { contains: query.candidate, mode: 'insensitive' } }
      : {}),
    ...(hasJobFilters ? { job: { is: jobWhere } } : {}),
    ...(query.status ? { status: query.status } : {}),
    ...(query.experience
      ? { experienceLevel: { equals: query.experience, mode: 'insensitive' } }
      : {}),
    ...(from || before
      ? {
          createdAt: {
            ...(from ? { gte: from } : {}),
            ...(before ? { lt: before } : {}),
          },
        }
      : {}),
  }
}

export async function listApplications(query: ApplicationListQuery) {
  const where = createWhere(query)
  const order = query.sort === 'oldest' ? 'asc' : 'desc'
  const [total, records] = await Promise.all([
    prisma.jobApplication.count({ where }),
    prisma.jobApplication.findMany({
      where,
      orderBy: [{ createdAt: order }, { id: order }],
      select: applicationSelect,
    }),
  ])

  return { applications: records.map(toResponse), total }
}

export async function getApplicationStatistics(): Promise<AdminApplicationStatistics> {
  const counts = await prisma.jobApplication.groupBy({
    by: ['status'],
    _count: { _all: true },
  })
  const countFor = (status: ApplicationStatus) =>
    counts.find((item) => item.status === status)?._count._all ?? 0

  return {
    totalApplications: counts.reduce((total, item) => total + item._count._all, 0),
    newApplications: countFor(ApplicationStatus.NEW),
    underReview: countFor(ApplicationStatus.UNDER_REVIEW),
    shortlisted: countFor(ApplicationStatus.SHORTLISTED),
    interviewsScheduled: countFor(ApplicationStatus.INTERVIEW_SCHEDULED),
    selectedCandidates: countFor(ApplicationStatus.SELECTED),
  }
}

export async function getApplicationById(id: string) {
  const application = await prisma.jobApplication.findUnique({
    where: { id },
    select: applicationSelect,
  })
  if (!application) {
    throw new HttpError(404, 'APPLICATION_NOT_FOUND', 'Application was not found.')
  }
  return toResponse(application)
}

export async function getApplicationResume(id: string) {
  const application = await prisma.jobApplication.findUnique({
    where: { id },
    select: {
      resumeObjectKey: true,
      resumeFileName: true,
      resumeContentType: true,
    },
  })
  if (!application) {
    throw new HttpError(404, 'APPLICATION_NOT_FOUND', 'Application was not found.')
  }
  return {
    fileName: application.resumeFileName,
    contentType: application.resumeContentType,
    content: await readStoredResume(application.resumeObjectKey),
  }
}

export async function updateApplicationStatus(
  id: string,
  input: ApplicationStatusInput,
): Promise<AdminApplicationStatusUpdateResponse> {
  let previousStatus: ApplicationStatus
  let application: ApplicationRecord
  let statusChanged: boolean

  try {
    const result = await prisma.$transaction(
      async (transaction) => {
        const existing = await transaction.jobApplication.findUnique({
          where: { id },
          select: applicationSelect,
        })
        if (!existing) {
          throw new HttpError(404, 'APPLICATION_NOT_FOUND', 'Application was not found.')
        }

        if (existing.status === input.status) {
          return {
            previousStatus: existing.status,
            application: existing,
            statusChanged: false,
          }
        }

        const updated = await transaction.jobApplication.update({
          where: { id },
          data: { status: input.status },
          select: applicationSelect,
        })
        return {
          previousStatus: existing.status,
          application: updated,
          statusChanged: true,
        }
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    )
    previousStatus = result.previousStatus
    application = result.application
    statusChanged = result.statusChanged
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2025') {
        throw new HttpError(404, 'APPLICATION_NOT_FOUND', 'Application was not found.')
      }
      if (error.code === 'P2034') {
        throw new HttpError(
          409,
          'CONCURRENT_UPDATE',
          'The request conflicted with another update. Please retry.',
        )
      }
    }
    throw error
  }

  const recipient = application.applicantEmail.trim()
  let emailStatus: ApplicationStatusEmailStatus = 'skipped'

  if (statusChanged) {
    try {
      emailStatus = recipient
        ? await sendApplicationStatusUpdateEmail({
            applicationId: application.id,
            candidateName: application.applicantName,
            candidateEmail: recipient,
            jobTitle: application.job.title,
            companyName: application.job.employerProfile.companyName,
            previousStatus,
            newStatus: application.status,
          })
        : 'failed'
    } catch {
      console.error('Application status update email delivery failed unexpectedly.', {
        referenceId: application.id,
        recipientType: 'candidate',
      })
      emailStatus = 'failed'
    }
  }

  return {
    ...toResponse(application),
    emailNotification: {
      status: emailStatus,
      recipient,
    },
  }
}
