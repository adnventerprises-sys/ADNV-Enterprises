import { ApplicationStatus } from '../generated/prisma/enums.js'
import { prisma } from '../config/prisma.js'
import { HttpError } from '../utils/http-error.js'

const statusLabels: Record<ApplicationStatus, string> = {
  [ApplicationStatus.NEW]: 'New',
  [ApplicationStatus.UNDER_REVIEW]: 'Under Review',
  [ApplicationStatus.SHORTLISTED]: 'Shortlisted',
  [ApplicationStatus.INTERVIEW_SCHEDULED]: 'Interview Scheduled',
  [ApplicationStatus.SELECTED]: 'Selected',
  [ApplicationStatus.REJECTED]: 'Rejected',
  [ApplicationStatus.WITHDRAWN]: 'Withdrawn',
}

export async function listCandidateApplications(
  userId: string,
  sort: 'newest' | 'oldest',
) {
  const profile = await prisma.candidateProfile.findUnique({
    where: { userId },
    select: { id: true },
  })
  if (!profile) {
    throw new HttpError(404, 'CANDIDATE_PROFILE_NOT_FOUND', 'Candidate profile was not found.')
  }

  const applications = await prisma.jobApplication.findMany({
    where: { candidateProfileId: profile.id },
    orderBy: [
      { createdAt: sort === 'oldest' ? 'asc' : 'desc' },
      { id: sort === 'oldest' ? 'asc' : 'desc' },
    ],
    select: {
      id: true,
      jobId: true,
      applicantName: true,
      coverLetter: true,
      resumeFileName: true,
      createdAt: true,
      status: true,
      job: {
        select: {
          title: true,
          industry: true,
          city: true,
          state: true,
          workLocation: true,
          employerProfile: { select: { companyName: true } },
        },
      },
    },
  })

  return applications.map((application) => ({
    id: application.id,
    jobId: application.jobId,
    jobTitle: application.job.title,
    companyName: application.job.employerProfile.companyName,
    industry: application.job.industry,
    location:
      [application.job.city, application.job.state].filter(Boolean).join(', ') ||
      application.job.workLocation,
    appliedDate: application.createdAt.toISOString(),
    status: statusLabels[application.status],
    message: application.coverLetter,
    resumeFileName: application.resumeFileName,
  }))
}
