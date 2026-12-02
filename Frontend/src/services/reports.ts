import { apiRequest } from './api'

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

export interface AdminReportFilters {
  dateFrom: string
  dateTo: string
  industry?: string
  location?: string
}

export function getAdminReports(
  filters: AdminReportFilters,
  signal?: AbortSignal,
): Promise<AdminReportData> {
  const params = new URLSearchParams({
    dateFrom: filters.dateFrom,
    dateTo: filters.dateTo,
  })
  if (filters.industry) params.set('industry', filters.industry)
  if (filters.location) params.set('location', filters.location)

  return apiRequest(`/admin/reports?${params.toString()}`, {
    ...(signal ? { signal } : {}),
  })
}
