import { Gender, CandidateExperienceType } from '../generated/prisma/enums.js'
import type { Prisma } from '../generated/prisma/client.js'
import { prisma } from '../config/prisma.js'
import { HttpError } from '../utils/http-error.js'
import { removeStoredResume, storeResume } from './resumeStorage.service.js'
import type { CandidateProfileUpdateInput } from '../validators/candidatePortal.validator.js'

const profileSelect = {
  id: true,
  fullName: true,
  dateOfBirth: true,
  gender: true,
  currentLocation: true,
  preferredLocation: true,
  careerObjective: true,
  experienceType: true,
  skills: true,
  resumeFileName: true,
  user: { select: { email: true, mobile: true } },
  educations: {
    orderBy: { createdAt: 'asc' },
    select: {
      id: true,
      qualification: true,
      specialization: true,
      institution: true,
      university: true,
      graduationYear: true,
      score: true,
    },
  },
  experiences: {
    orderBy: { createdAt: 'asc' },
    select: {
      id: true,
      companyName: true,
      jobTitle: true,
      employmentType: true,
      startDate: true,
      endDate: true,
      responsibilities: true,
    },
  },
} satisfies Prisma.CandidateProfileSelect

type CandidateProfileRecord = Prisma.CandidateProfileGetPayload<{
  select: typeof profileSelect
}>

function toProfile(record: CandidateProfileRecord) {
  return {
    id: record.id,
    fullName: record.fullName,
    email: record.user.email,
    mobile: record.user.mobile ?? '',
    dateOfBirth: record.dateOfBirth?.toISOString().slice(0, 10) ?? '',
    gender: record.gender ?? '',
    currentLocation: record.currentLocation,
    preferredLocation: record.preferredLocation ?? '',
    careerObjective: record.careerObjective ?? '',
    experienceType:
      record.experienceType === CandidateExperienceType.FRESHER
        ? 'Fresher'
        : 'Experienced',
    skills: record.skills,
    resumeFileName: record.resumeFileName,
    educations: record.educations,
    experiences: record.experiences,
  }
}

async function findProfile(userId: string): Promise<CandidateProfileRecord> {
  const profile = await prisma.candidateProfile.findUnique({
    where: { userId },
    select: profileSelect,
  })
  if (!profile) {
    throw new HttpError(404, 'CANDIDATE_PROFILE_NOT_FOUND', 'Candidate profile was not found.')
  }
  return profile
}

export async function getCandidateProfile(userId: string) {
  return toProfile(await findProfile(userId))
}

export async function updateCandidateProfile(
  userId: string,
  input: CandidateProfileUpdateInput,
) {
  const existing = await prisma.candidateProfile.findUnique({
    where: { userId },
    select: { id: true, resumeObjectKey: true },
  })
  if (!existing) {
    throw new HttpError(404, 'CANDIDATE_PROFILE_NOT_FOUND', 'Candidate profile was not found.')
  }

  const storedResume = input.resume ? await storeResume(input.resume) : undefined
  const nextResumeData = storedResume
    ? {
        resumeObjectKey: storedResume.objectKey,
        resumeFileName: storedResume.fileName,
        resumeContentType: storedResume.contentType,
        resumeSizeBytes: storedResume.sizeBytes,
      }
    : input.removeResume
      ? {
          resumeObjectKey: null,
          resumeFileName: null,
          resumeContentType: null,
          resumeSizeBytes: null,
        }
      : {}

  try {
    await prisma.$transaction(async (transaction) => {
      await transaction.candidateProfile.update({
        where: { id: existing.id },
        data: {
          fullName: input.fullName,
          dateOfBirth: input.dateOfBirth ? new Date(input.dateOfBirth) : null,
          gender: input.gender as Gender | null,
          currentLocation: input.currentLocation,
          preferredLocation: input.preferredLocation ?? null,
          careerObjective: input.careerObjective ?? null,
          experienceType:
            input.experienceType === 'FRESHER'
              ? CandidateExperienceType.FRESHER
              : CandidateExperienceType.EXPERIENCED,
          skills: input.skills,
          ...nextResumeData,
        },
      })
      await transaction.user.update({
        where: { id: userId },
        data: { mobile: input.mobile },
      })
      await transaction.candidateEducation.deleteMany({
        where: { candidateProfileId: existing.id },
      })
      await transaction.candidateExperience.deleteMany({
        where: { candidateProfileId: existing.id },
      })
      if (input.educations.length) {
        await transaction.candidateEducation.createMany({
          data: input.educations.map((education) => ({
            candidateProfileId: existing.id,
            qualification: education.qualification,
            specialization: education.specialization ?? null,
            institution: education.institution ?? null,
            university: education.university ?? null,
            graduationYear: education.graduationYear ?? null,
            score: education.score ?? null,
          })),
        })
      }
      if (input.experiences.length) {
        await transaction.candidateExperience.createMany({
          data: input.experiences.map((experience) => ({
            candidateProfileId: existing.id,
            companyName: experience.companyName,
            jobTitle: experience.jobTitle,
            employmentType: experience.employmentType,
            startDate: experience.startDate ?? null,
            endDate: experience.endDate ?? null,
            responsibilities: experience.responsibilities ?? null,
          })),
        })
      }
    })
  } catch (error) {
    if (storedResume) await storedResume.remove()
    throw error
  }

  if (existing.resumeObjectKey && (storedResume || input.removeResume)) {
    try {
      await removeStoredResume(existing.resumeObjectKey)
    } catch (error) {
      console.error('Unable to remove a replaced candidate resume.', error)
    }
  }

  return getCandidateProfile(userId)
}
