import { JobStatus } from '../generated/prisma/enums.js'
import { prisma } from '../config/prisma.js'
import { HttpError } from '../utils/http-error.js'

async function getCandidateProfileId(userId: string): Promise<string> {
  const profile = await prisma.candidateProfile.findUnique({
    where: { userId },
    select: { id: true },
  })
  if (!profile) {
    throw new HttpError(404, 'CANDIDATE_PROFILE_NOT_FOUND', 'Candidate profile was not found.')
  }
  return profile.id
}

export async function listCandidateSavedJobs(userId: string): Promise<string[]> {
  const candidateProfileId = await getCandidateProfileId(userId)
  const savedJobs = await prisma.savedJob.findMany({
    where: { candidateProfileId },
    orderBy: { createdAt: 'desc' },
    select: { jobId: true },
  })
  return savedJobs.map((savedJob) => savedJob.jobId)
}

export async function saveCandidateJob(userId: string, jobId: string): Promise<void> {
  const [candidateProfileId, job] = await Promise.all([
    getCandidateProfileId(userId),
    prisma.job.findFirst({
      where: {
        id: jobId,
        status: JobStatus.ACTIVE,
        applicationDeadline: { gte: utcToday() },
      },
      select: { id: true },
    }),
  ])
  if (!job) {
    throw new HttpError(404, 'JOB_NOT_AVAILABLE', 'This job is no longer available.')
  }

  await prisma.savedJob.upsert({
    where: { candidateProfileId_jobId: { candidateProfileId, jobId } },
    create: { candidateProfileId, jobId },
    update: {},
  })
}

export async function removeCandidateSavedJob(userId: string, jobId: string): Promise<void> {
  const candidateProfileId = await getCandidateProfileId(userId)
  await prisma.savedJob.deleteMany({ where: { candidateProfileId, jobId } })
}

function utcToday(): Date {
  const today = new Date()
  today.setUTCHours(0, 0, 0, 0)
  return today
}
