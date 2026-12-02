import {
  ApplicationStatus,
  CandidateStatus,
  JobStatus,
} from '../generated/prisma/enums.js'
import { prisma } from '../config/prisma.js'
import { HttpError } from '../utils/http-error.js'

const candidateStatusLabels: Record<CandidateStatus, string> = {
  [CandidateStatus.ACTIVE]: 'Active',
  [CandidateStatus.INACTIVE]: 'Inactive',
  [CandidateStatus.PENDING_VERIFICATION]: 'Pending Verification',
  [CandidateStatus.PROFILE_INCOMPLETE]: 'Profile Incomplete',
  [CandidateStatus.SUSPENDED]: 'Suspended',
}

const applicationStatusLabels: Record<ApplicationStatus, string> = {
  [ApplicationStatus.NEW]: 'New',
  [ApplicationStatus.UNDER_REVIEW]: 'Under Review',
  [ApplicationStatus.SHORTLISTED]: 'Shortlisted',
  [ApplicationStatus.INTERVIEW_SCHEDULED]: 'Interview Scheduled',
  [ApplicationStatus.SELECTED]: 'Selected',
  [ApplicationStatus.REJECTED]: 'Rejected',
  [ApplicationStatus.WITHDRAWN]: 'Withdrawn',
}

function utcToday(): Date {
  const today = new Date()
  today.setUTCHours(0, 0, 0, 0)
  return today
}

export async function getCandidateDashboard(userId: string) {
  const profile = await prisma.candidateProfile.findUnique({
    where: { userId },
    select: {
      fullName: true,
      status: true,
      user: { select: { email: true } },
      _count: { select: { applications: true, savedJobs: true } },
      applications: {
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        take: 5,
        select: {
          id: true,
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
      },
    },
  })

  if (!profile) {
    throw new HttpError(404, 'CANDIDATE_PROFILE_NOT_FOUND', 'Candidate profile was not found.')
  }

  const availableJobs = await prisma.job.count({
    where: {
      status: JobStatus.ACTIVE,
      applicationDeadline: { gte: utcToday() },
    },
  })

  return {
    candidateName: profile.fullName,
    email: profile.user.email,
    profileStatus: candidateStatusLabels[profile.status],
    availableJobs,
    totalApplications: profile._count.applications,
    savedJobs: profile._count.savedJobs,
    recentApplications: profile.applications.map((application) => ({
      id: application.id,
      jobTitle: application.job.title,
      companyName: application.job.employerProfile.companyName,
      industry: application.job.industry,
      location:
        [application.job.city, application.job.state].filter(Boolean).join(', ') ||
        application.job.workLocation,
      status: applicationStatusLabels[application.status],
      appliedAt: application.createdAt.toISOString(),
    })),
  }
}
