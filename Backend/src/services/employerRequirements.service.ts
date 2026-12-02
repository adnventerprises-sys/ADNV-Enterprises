import { Prisma } from '../generated/prisma/client.js'
import {
  EmployerStatus,
  RequirementPriority,
  RequirementStatus,
} from '../generated/prisma/enums.js'
import { prisma } from '../config/prisma.js'
import { HttpError } from '../utils/http-error.js'
import type {
  AdminRequirementRecord,
  EmployerRequirementContext,
  RequirementStatistics,
} from '../types/adminRequirements.types.js'
import {
  employmentTypeLabel,
  requirementPriorityLabel,
  salaryTypeLabel,
  toAdminRequirementStatus,
  workModeLabel,
} from '../types/adminRequirements.types.js'
import type {
  CreateEmployerRequirementInput,
  RequirementListQuery,
} from '../validators/employerRequirements.validator.js'

const requirementInclude = {
  employerProfile: {
    include: { user: { select: { email: true, mobile: true } } },
  },
} satisfies Prisma.EmployerRequirementInclude

type RequirementWithEmployer = Prisma.EmployerRequirementGetPayload<{
  include: typeof requirementInclude
}>
type PublicHiringRequestModel = NonNullable<
  Awaited<ReturnType<typeof prisma.publicHiringRequest.findUnique>>
>

function companyLocation(profile: {
  companyLocation: string
  city: string | null
  state: string | null
}): string {
  return [profile.companyLocation, profile.city, profile.state]
    .filter((part, index, parts) => part && parts.indexOf(part) === index)
    .join(', ')
}

function toRequirementRecord(
  requirement: RequirementWithEmployer,
): Omit<AdminRequirementRecord, 'source'> {
  const minSalary =
    requirement.minSalary === null ? null : Number(requirement.minSalary)
  const maxSalary =
    requirement.maxSalary === null ? null : Number(requirement.maxSalary)
  const salaryRange =
    minSalary !== null && maxSalary !== null
      ? `₹${minSalary} – ₹${maxSalary}`
      : minSalary !== null
        ? `From ₹${minSalary}`
        : maxSalary !== null
          ? `Up to ₹${maxSalary}`
          : undefined

  return {
    id: requirement.id,
    companyName: requirement.employerProfile.companyName,
    contactPerson: requirement.employerProfile.contactPerson,
    designation: requirement.employerProfile.designation ?? undefined,
    officialEmail: requirement.employerProfile.user.email,
    mobile:
      requirement.employerProfile.user.mobile ??
      requirement.employerProfile.alternateMobile ??
      '',
    companyLocation: companyLocation(requirement.employerProfile),
    jobTitle: requirement.jobTitle,
    industry: requirement.industry,
    department: requirement.department ?? undefined,
    openings: requirement.openings,
    employmentType: employmentTypeLabel(requirement.employmentType),
    workMode: workModeLabel(requirement.workMode),
    jobLocation: requirement.jobLocation,
    qualification: requirement.minQualification,
    experience: requirement.experienceLevel,
    minExperience:
      requirement.minExperience === null
        ? null
        : Number(requirement.minExperience),
    maxExperience:
      requirement.maxExperience === null
        ? null
        : Number(requirement.maxExperience),
    requiredSkills: requirement.requiredSkills,
    preferredSkills: requirement.preferredSkills ?? undefined,
    responsibilities: requirement.responsibilities,
    salaryRange,
    salaryType: salaryTypeLabel(requirement.salaryType),
    benefits: requirement.benefits ?? undefined,
    expectedJoiningDate:
      requirement.expectedJoiningDate?.toISOString().slice(0, 10) ?? undefined,
    priority: requirementPriorityLabel(requirement.priority),
    description: requirement.requirementDescription ?? undefined,
    additionalMessage: requirement.additionalMessage ?? undefined,
    submissionDate: requirement.submittedAt.toISOString(),
    status: toAdminRequirementStatus(requirement.status),
  }
}

function toPublicRequirementRecord(
  request: PublicHiringRequestModel,
): AdminRequirementRecord {
  return {
    id: `public_${request.id}`,
    source: 'Public Website',
    companyName: request.companyName,
    contactPerson: request.contactPerson,
    officialEmail: request.officialEmail,
    mobile: request.mobile,
    companyLocation: request.companyLocation,
    companyWebsite: request.companyWebsite ?? undefined,
    jobTitle: request.jobTitle,
    industry: request.industry,
    openings: request.openings,
    employmentType: employmentTypeLabel(request.employmentType),
    workMode: 'Not specified',
    jobLocation: request.jobLocation,
    qualification: request.qualification,
    experience: request.experience,
    minExperience: null,
    maxExperience: null,
    requiredSkills: request.requiredSkills ?? '',
    responsibilities: request.jobDescription,
    salaryRange: request.salaryRange ?? undefined,
    salaryType: 'Not specified',
    priority: 'Normal',
    additionalMessage: request.additionalMessage ?? undefined,
    submissionDate: request.submittedAt.toISOString(),
    status: toAdminRequirementStatus(request.status),
  }
}

async function getActiveEmployer(userId: string) {
  const profile = await prisma.employerProfile.findUnique({
    where: { userId },
    include: { user: { select: { email: true, mobile: true } } },
  })
  if (!profile) {
    throw new HttpError(404, 'EMPLOYER_PROFILE_NOT_FOUND', 'Employer profile was not found.')
  }
  if (profile.status !== EmployerStatus.ACTIVE) {
    throw new HttpError(
      403,
      'EMPLOYER_NOT_ACTIVE',
      'Your employer account must be activated before you can submit hiring requirements.',
    )
  }
  return profile
}

export async function getEmployerRequirementContext(
  userId: string,
): Promise<EmployerRequirementContext> {
  const profile = await getActiveEmployer(userId)
  return {
    employerProfileId: profile.id,
    companyName: profile.companyName,
    contactPerson: profile.contactPerson,
    designation: profile.designation,
    officialEmail: profile.user.email,
    mobile: profile.user.mobile ?? profile.alternateMobile ?? '',
    companyLocation: companyLocation(profile),
    industry: profile.industry,
  }
}

export async function createEmployerRequirement(
  userId: string,
  input: CreateEmployerRequirementInput,
): Promise<AdminRequirementRecord> {
  const profile = await getActiveEmployer(userId)
  const requirement = await prisma.employerRequirement.create({
    data: {
      employerProfileId: profile.id,
      companyName: profile.companyName,
      contactPerson: profile.contactPerson,
      designation: profile.designation,
      officialEmail: profile.user.email,
      mobile: profile.user.mobile ?? profile.alternateMobile ?? '',
      companyLocation: companyLocation(profile),
      jobTitle: input.jobTitle,
      industry: input.industry,
      department: input.department ?? null,
      openings: input.openings,
      employmentType: input.employmentType,
      jobLocation: input.jobLocation,
      workMode: input.workMode,
      minQualification: input.minQualification,
      preferredQualification: input.preferredQualification ?? null,
      experienceLevel: input.experienceLevel,
      minExperience: input.minExperience ?? null,
      maxExperience: input.maxExperience ?? null,
      requiredSkills: input.requiredSkills,
      preferredSkills: input.preferredSkills ?? null,
      responsibilities: input.responsibilities,
      minSalary: input.minSalary ?? null,
      maxSalary: input.maxSalary ?? null,
      salaryType: input.salaryType,
      benefits: input.benefits ?? null,
      expectedJoiningDate: input.expectedJoiningDate
        ? new Date(`${input.expectedJoiningDate}T00:00:00.000Z`)
        : null,
      priority: input.priority,
      requirementDescription: input.requirementDescription ?? null,
      additionalMessage: input.additionalMessage ?? null,
      consentAcceptedAt: new Date(),
      status: RequirementStatus.SUBMITTED,
    },
    include: requirementInclude,
  })
  return { ...toRequirementRecord(requirement), source: 'Employer Portal' }
}

export async function listEmployerRequirements(
  userId: string,
): Promise<AdminRequirementRecord[]> {
  const profile = await getActiveEmployer(userId)
  const requirements = await prisma.employerRequirement.findMany({
    where: { employerProfileId: profile.id },
    include: requirementInclude,
    orderBy: [{ submittedAt: 'desc' }, { id: 'desc' }],
  })
  return requirements.map((requirement) => ({
    ...toRequirementRecord(requirement),
    source: 'Employer Portal' as const,
  }))
}

export async function listAdminRequirements(
  query: RequirementListQuery,
): Promise<{ requirements: AdminRequirementRecord[]; total: number }> {
  const employerWhere: Prisma.EmployerRequirementWhereInput = {
    ...(query.company
      ? {
          employerProfile: {
            companyName: { contains: query.company, mode: 'insensitive' },
          },
        }
      : {}),
    ...(query.job
      ? { jobTitle: { contains: query.job, mode: 'insensitive' } }
      : {}),
    ...(query.industry
      ? { industry: { equals: query.industry, mode: 'insensitive' } }
      : {}),
    ...(query.employmentType ? { employmentType: query.employmentType } : {}),
    ...(query.priority ? { priority: query.priority } : {}),
    ...(query.status ? { status: query.status } : {}),
    ...(query.location
      ? { jobLocation: { contains: query.location, mode: 'insensitive' } }
      : {}),
  }
  const publicWhere: Prisma.PublicHiringRequestWhereInput = {
    ...(query.company
      ? { companyName: { contains: query.company, mode: 'insensitive' } }
      : {}),
    ...(query.job
      ? { jobTitle: { contains: query.job, mode: 'insensitive' } }
      : {}),
    ...(query.industry
      ? { industry: { equals: query.industry, mode: 'insensitive' } }
      : {}),
    ...(query.employmentType ? { employmentType: query.employmentType } : {}),
    ...(query.status ? { status: query.status } : {}),
    ...(query.location
      ? { jobLocation: { contains: query.location, mode: 'insensitive' } }
      : {}),
  }
  const order = query.sort === 'oldest' ? 'asc' : 'desc'
  const includePublicRequests = query.priority !== 'URGENT'
  const [
    employerTotal,
    employerRequirements,
    publicTotal,
    publicRequests,
  ] = await Promise.all([
    prisma.employerRequirement.count({ where: employerWhere }),
    prisma.employerRequirement.findMany({
      where: employerWhere,
      include: requirementInclude,
      orderBy: [{ submittedAt: order }, { id: order }],
    }),
    includePublicRequests ? prisma.publicHiringRequest.count({ where: publicWhere }) : 0,
    includePublicRequests
      ? prisma.publicHiringRequest.findMany({
          where: publicWhere,
          orderBy: [{ submittedAt: order }, { id: order }],
        })
      : [],
  ])
  const requirements = [
    ...employerRequirements.map((requirement) => ({
      ...toRequirementRecord(requirement),
      source: 'Employer Portal' as const,
    })),
    ...publicRequests.map(toPublicRequirementRecord),
  ].sort((left, right) => {
    const timeDifference =
      new Date(right.submissionDate).getTime() -
      new Date(left.submissionDate).getTime()
    return (query.sort === 'oldest' ? -timeDifference : timeDifference) ||
      left.id.localeCompare(right.id)
  })

  return { requirements, total: employerTotal + publicTotal }
}

export async function getAdminRequirement(
  id: string,
): Promise<AdminRequirementRecord> {
  if (id.startsWith('public_')) {
    const request = await prisma.publicHiringRequest.findUnique({
      where: { id: id.slice('public_'.length) },
    })
    if (!request) {
      throw new HttpError(404, 'REQUIREMENT_NOT_FOUND', 'Hiring requirement was not found.')
    }
    return toPublicRequirementRecord(request)
  }

  const requirement = await prisma.employerRequirement.findUnique({
    where: { id },
    include: requirementInclude,
  })
  if (!requirement) {
    throw new HttpError(404, 'REQUIREMENT_NOT_FOUND', 'Hiring requirement was not found.')
  }
  return { ...toRequirementRecord(requirement), source: 'Employer Portal' }
}

export async function getRequirementStatistics(): Promise<RequirementStatistics> {
  const [employerCounts, publicCounts] = await Promise.all([
    prisma.employerRequirement.groupBy({
      by: ['status'],
      _count: { _all: true },
    }),
    prisma.publicHiringRequest.groupBy({
      by: ['status'],
      _count: { _all: true },
    }),
  ])
  const counts = new Map<RequirementStatus, number>()
  for (const { status, _count } of [...employerCounts, ...publicCounts]) {
    counts.set(status, (counts.get(status) ?? 0) + _count._all)
  }
  const countFor = (...statuses: RequirementStatus[]) =>
    statuses.reduce((total, status) => total + (counts.get(status) ?? 0), 0)

  return {
    totalRequirements: Array.from(counts.values()).reduce(
      (total, count) => total + count,
      0,
    ),
    pendingReview: countFor(
      RequirementStatus.SUBMITTED,
      RequirementStatus.PENDING_REVIEW,
    ),
    inProgress: countFor(
      RequirementStatus.IN_PROGRESS,
      RequirementStatus.CANDIDATE_SOURCING,
      RequirementStatus.INTERVIEW_COORDINATION,
    ),
    completed: countFor(RequirementStatus.COMPLETED),
  }
}

export async function updateRequirementStatus(
  id: string,
  status: RequirementStatus,
): Promise<AdminRequirementRecord> {
  try {
    if (id.startsWith('public_')) {
      const request = await prisma.publicHiringRequest.update({
        where: { id: id.slice('public_'.length) },
        data: { status },
      })
      return toPublicRequirementRecord(request)
    }

    const requirement = await prisma.employerRequirement.update({
      where: { id },
      data: { status },
      include: requirementInclude,
    })
    return { ...toRequirementRecord(requirement), source: 'Employer Portal' }
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2025'
    ) {
      throw new HttpError(404, 'REQUIREMENT_NOT_FOUND', 'Hiring requirement was not found.')
    }
    throw error
  }
}
