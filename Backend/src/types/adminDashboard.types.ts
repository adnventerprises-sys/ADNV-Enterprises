export interface AdminDashboardActivity {
  id: string
  description: string
  occurredAt: string
  href: string
}

export interface AdminDashboardData {
  summary: {
    totalCandidates: number
    totalEmployers: number
    activeJobPostings: number
    totalApplications: number
    pendingHiringRequirements: number
    totalEnquiries: number
  }
  pipeline: {
    candidateRegistrations: number
    employerRegistrations: number
    jobPostings: number
    candidateApplications: number
    applicationReview: number
    interviewCoordination: number
    hiringCompletion: number
  }
  recentActivity: AdminDashboardActivity[]
  systemInfo: {
    environment: string
    backendStatus: 'Connected'
    databaseStatus: 'Connected'
  }
}

export interface DataResponse<T> {
  data: T
}
