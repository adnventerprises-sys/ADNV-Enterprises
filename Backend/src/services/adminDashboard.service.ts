import {
  ApplicationStatus,
  JobStatus,
  RequirementStatus,
} from '../generated/prisma/enums.js'
import { env } from '../config/env.js'
import { prisma } from '../config/prisma.js'
import type {
  AdminDashboardActivity,
  AdminDashboardData,
} from '../types/adminDashboard.types.js'

const RECENT_ACTIVITY_LIMIT = 8
const PENDING_REQUIREMENT_STATUSES = [
  RequirementStatus.SUBMITTED,
  RequirementStatus.PENDING_REVIEW,
]
const REVIEW_APPLICATION_STATUSES = [
  ApplicationStatus.NEW,
  ApplicationStatus.UNDER_REVIEW,
]

interface CreatedRecord {
  id: string
  createdAt: Date
}

function createActivities(
  records: CreatedRecord[],
  kind: string,
  description: string,
  href: string,
): AdminDashboardActivity[] {
  return records.map(({ id, createdAt }) => ({
    id: `${kind}:${id}`,
    description,
    occurredAt: createdAt.toISOString(),
    href,
  }))
}

export async function getAdminDashboard(): Promise<AdminDashboardData> {
  const today = new Date()
  today.setUTCHours(0, 0, 0, 0)

  const [
    totalCandidates,
    totalEmployers,
    activeJobPostings,
    totalJobs,
    totalApplications,
    applicationReview,
    interviewCoordination,
    pendingEmployerRequirements,
    pendingPublicHiringRequests,
    completedEmployerRequirements,
    completedPublicHiringRequests,
    totalEnquiries,
    recentCandidates,
    recentEmployers,
    recentJobs,
    recentApplications,
    recentEmployerRequirements,
    recentPublicHiringRequests,
    recentEnquiries,
  ] = await Promise.all([
    prisma.candidateProfile.count(),
    prisma.employerProfile.count(),
    prisma.job.count({
      where: {
        status: JobStatus.ACTIVE,
        applicationDeadline: { gte: today },
      },
    }),
    prisma.job.count(),
    prisma.jobApplication.count(),
    prisma.jobApplication.count({
      where: { status: { in: REVIEW_APPLICATION_STATUSES } },
    }),
    prisma.jobApplication.count({
      where: { status: ApplicationStatus.INTERVIEW_SCHEDULED },
    }),
    prisma.employerRequirement.count({
      where: { status: { in: PENDING_REQUIREMENT_STATUSES } },
    }),
    prisma.publicHiringRequest.count({
      where: { status: { in: PENDING_REQUIREMENT_STATUSES } },
    }),
    prisma.employerRequirement.count({
      where: { status: RequirementStatus.COMPLETED },
    }),
    prisma.publicHiringRequest.count({
      where: { status: RequirementStatus.COMPLETED },
    }),
    prisma.contactEnquiry.count(),
    prisma.candidateProfile.findMany({
      select: { id: true, createdAt: true },
      orderBy: { createdAt: 'desc' },
      take: RECENT_ACTIVITY_LIMIT,
    }),
    prisma.employerProfile.findMany({
      select: { id: true, createdAt: true },
      orderBy: { createdAt: 'desc' },
      take: RECENT_ACTIVITY_LIMIT,
    }),
    prisma.job.findMany({
      select: { id: true, createdAt: true },
      orderBy: { createdAt: 'desc' },
      take: RECENT_ACTIVITY_LIMIT,
    }),
    prisma.jobApplication.findMany({
      select: { id: true, createdAt: true },
      orderBy: { createdAt: 'desc' },
      take: RECENT_ACTIVITY_LIMIT,
    }),
    prisma.employerRequirement.findMany({
      select: { id: true, createdAt: true },
      orderBy: { createdAt: 'desc' },
      take: RECENT_ACTIVITY_LIMIT,
    }),
    prisma.publicHiringRequest.findMany({
      select: { id: true, createdAt: true },
      orderBy: { createdAt: 'desc' },
      take: RECENT_ACTIVITY_LIMIT,
    }),
    prisma.contactEnquiry.findMany({
      select: { id: true, createdAt: true },
      orderBy: { createdAt: 'desc' },
      take: RECENT_ACTIVITY_LIMIT,
    }),
  ])

  const recentActivity = [
    ...createActivities(
      recentCandidates,
      'candidate',
      'Candidate registered',
      '/admin/candidates',
    ),
    ...createActivities(
      recentEmployers,
      'employer',
      'Employer registered',
      '/admin/employers',
    ),
    ...createActivities(recentJobs, 'job', 'Job posting created', '/admin/jobs'),
    ...createActivities(
      recentApplications,
      'application',
      'Candidate application submitted',
      '/admin/applications',
    ),
    ...createActivities(
      recentEmployerRequirements,
      'employer-requirement',
      'Employer hiring requirement submitted',
      '/admin/requirements',
    ),
    ...createActivities(
      recentPublicHiringRequests,
      'public-hiring-request',
      'Public hiring request submitted',
      '/admin/requirements',
    ),
    ...createActivities(
      recentEnquiries,
      'enquiry',
      'Contact enquiry received',
      '/admin/enquiries',
    ),
  ]
    .sort(
      (left, right) =>
        new Date(right.occurredAt).getTime() - new Date(left.occurredAt).getTime(),
    )
    .slice(0, RECENT_ACTIVITY_LIMIT)

  return {
    summary: {
      totalCandidates,
      totalEmployers,
      activeJobPostings,
      totalApplications,
      pendingHiringRequirements:
        pendingEmployerRequirements + pendingPublicHiringRequests,
      totalEnquiries,
    },
    pipeline: {
      candidateRegistrations: totalCandidates,
      employerRegistrations: totalEmployers,
      jobPostings: totalJobs,
      candidateApplications: totalApplications,
      applicationReview,
      interviewCoordination,
      hiringCompletion:
        completedEmployerRequirements + completedPublicHiringRequests,
    },
    recentActivity,
    systemInfo: {
      environment: env.NODE_ENV,
      backendStatus: 'Connected',
      databaseStatus: 'Connected',
    },
  }
}
