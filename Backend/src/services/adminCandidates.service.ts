import { Prisma } from '../generated/prisma/client.js'
import {
  CandidateExperienceType,
  CandidateStatus,
} from '../generated/prisma/enums.js'
import { prisma } from '../config/prisma.js'
import { HttpError } from '../utils/http-error.js'
import type {
  AdminCandidateRecord,
  AdminCandidateStatistics,
  AdminCandidateStatus,
} from '../types/adminCandidates.types.js'
import { toAdminCandidateStatus } from '../types/adminCandidates.types.js'
import type {
  CandidateListQuery,
  CandidateStatusInput,
} from '../validators/adminCandidates.validator.js'

const candidateSelect = {
  id: true,
  fullName: true,
  currentLocation: true,
  preferredLocation: true,
  experienceType: true,
  status: true,
  skills: true,
  resumeFileName: true,
  createdAt: true,
  user: { select: { email: true, mobile: true } },
  educations: {
    orderBy: { createdAt: 'desc' },
    select: { qualification: true, institution: true, graduationYear: true },
  },
  experiences: {
    orderBy: { createdAt: 'desc' },
    select: { jobTitle: true },
  },
  settings: { select: { preferredIndustries: true, preferredLocations: true } },
} satisfies Prisma.CandidateProfileSelect

type CandidateRecord = Prisma.CandidateProfileGetPayload<{
  select: typeof candidateSelect
}>

const statusByLabel: Record<AdminCandidateStatus, CandidateStatus> = {
  Active: CandidateStatus.ACTIVE,
  Inactive: CandidateStatus.INACTIVE,
  'Pending Verification': CandidateStatus.PENDING_VERIFICATION,
  'Profile Incomplete': CandidateStatus.PROFILE_INCOMPLETE,
  Suspended: CandidateStatus.SUSPENDED,
}

function toAdminCandidate(candidate: CandidateRecord): AdminCandidateRecord {
  const education = candidate.educations[0]
  return {
    id: candidate.id,
    name: candidate.fullName,
    email: candidate.user.email,
    mobile: candidate.user.mobile ?? '',
    location: candidate.currentLocation,
    qualification: education?.qualification ?? 'Not provided',
    institution: education?.institution ?? undefined,
    graduationYear: education?.graduationYear ?? undefined,
    experience:
      candidate.experienceType === CandidateExperienceType.FRESHER
        ? 'Fresher'
        : 'Experienced',
    previousRole: candidate.experiences[0]?.jobTitle ?? undefined,
    skills: candidate.skills,
    preferredIndustry:
      candidate.settings?.preferredIndustries[0] ?? 'Not specified',
    preferredLocation:
      candidate.settings?.preferredLocations[0] ??
      candidate.preferredLocation ??
      'Not specified',
    resumeFileName: candidate.resumeFileName ?? undefined,
    registrationDate: candidate.createdAt.toISOString().slice(0, 10),
    status: toAdminCandidateStatus(candidate.status),
  }
}

function createWhere(query: CandidateListQuery): Prisma.CandidateProfileWhereInput {
  return {
    ...(query.name
      ? { fullName: { contains: query.name, mode: 'insensitive' } }
      : {}),
    ...(query.email
      ? {
          user: {
            is: { email: { contains: query.email, mode: 'insensitive' } },
          },
        }
      : {}),
    ...(query.qualification
      ? {
          educations: {
            some: {
              qualification: {
                contains: query.qualification,
                mode: 'insensitive',
              },
            },
          },
        }
      : {}),
    ...(query.industry
      ? {
          settings: {
            is: { preferredIndustries: { has: query.industry } },
          },
        }
      : {}),
    ...(query.experience
      ? {
          experienceType:
            query.experience === 'Fresher'
              ? CandidateExperienceType.FRESHER
              : CandidateExperienceType.EXPERIENCED,
        }
      : {}),
    ...(query.location
      ? {
          OR: [
            { currentLocation: { contains: query.location, mode: 'insensitive' } },
            { preferredLocation: { contains: query.location, mode: 'insensitive' } },
            {
              settings: {
                is: { preferredLocations: { has: query.location } },
              },
            },
          ],
        }
      : {}),
    ...(query.status ? { status: statusByLabel[query.status] } : {}),
  }
}

export async function listAdminCandidates(query: CandidateListQuery) {
  const where = createWhere(query)
  const orderBy =
    query.sort === 'name'
      ? [{ fullName: 'asc' as const }, { id: 'asc' as const }]
      : [
          { createdAt: query.sort === 'oldest' ? ('asc' as const) : ('desc' as const) },
          { id: query.sort === 'oldest' ? ('asc' as const) : ('desc' as const) },
        ]
  const records = await prisma.candidateProfile.findMany({
    where,
    orderBy,
    select: candidateSelect,
  })
  const skillsSearch = query.skills?.toLowerCase()
  const candidates = records
    .map(toAdminCandidate)
    .filter((candidate) =>
      skillsSearch
        ? candidate.skills.some((skill) =>
            skill.toLowerCase().includes(skillsSearch),
          )
        : true,
    )
  return { candidates, total: candidates.length }
}

export async function getAdminCandidateStatistics(): Promise<AdminCandidateStatistics> {
  const recentThreshold = new Date()
  recentThreshold.setUTCDate(recentThreshold.getUTCDate() - 30)
  const [
    totalCandidates,
    activeProfiles,
    pendingVerification,
    recentlyRegistered,
  ] = await Promise.all([
    prisma.candidateProfile.count(),
    prisma.candidateProfile.count({ where: { status: CandidateStatus.ACTIVE } }),
    prisma.candidateProfile.count({
      where: { status: CandidateStatus.PENDING_VERIFICATION },
    }),
    prisma.candidateProfile.count({ where: { createdAt: { gte: recentThreshold } } }),
  ])
  return {
    totalCandidates,
    activeProfiles,
    pendingVerification,
    recentlyRegistered,
  }
}

export async function getAdminCandidate(id: string): Promise<AdminCandidateRecord> {
  const candidate = await prisma.candidateProfile.findUnique({
    where: { id },
    select: candidateSelect,
  })
  if (!candidate) {
    throw new HttpError(404, 'CANDIDATE_NOT_FOUND', 'Candidate was not found.')
  }
  return toAdminCandidate(candidate)
}

export async function updateAdminCandidateStatus(
  id: string,
  input: CandidateStatusInput,
): Promise<AdminCandidateRecord> {
  try {
    const candidate = await prisma.candidateProfile.update({
      where: { id },
      data: { status: statusByLabel[input.status] },
      select: candidateSelect,
    })
    return toAdminCandidate(candidate)
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2025'
    ) {
      throw new HttpError(404, 'CANDIDATE_NOT_FOUND', 'Candidate was not found.')
    }
    throw error
  }
}
