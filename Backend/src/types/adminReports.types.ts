import type { AdminReportQuery } from '../validators/adminReports.validator.js'

export type { AdminReportQuery }

export interface ReportBucket {
  label: string
  count: number
}

export interface AdminReportData {
  summary: {
    totalCandidates: number
    totalEmployers: number
    totalJobs: number
    totalApplications: number
    totalRequirements: number
    totalEnquiries: number
  }
  charts: {
    jobsByIndustry: ReportBucket[]
    applicationsByStatus: ReportBucket[]
    candidateRegistrations: ReportBucket[]
    employerRegistrations: ReportBucket[]
    requirementSubmissions: ReportBucket[]
    enquirySubmissions: ReportBucket[]
  }
  filterOptions: {
    industries: string[]
    locations: string[]
  }
}

export interface DataResponse<T> {
  data: T
}
