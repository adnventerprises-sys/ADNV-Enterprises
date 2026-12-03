import { useCallback, useEffect, useState, type FormEvent } from 'react'
import {
  Calendar,
  CheckCircle2,
  Clock,
  FileText,
  Inbox,
  Search,
  UserCheck,
} from 'lucide-react'
import {
  AdminApplicationDetailsModal,
  ADMIN_APPLICATION_STATUSES,
  applicationStatusLabel,
  type AdminApplicationRecord,
  type AdminApplicationStatus,
  type ApplicationStatusNotice,
} from '../../components/admin/AdminApplicationDetailsModal'
import { Badge, Button, Card } from '../../components/ui'
import {
  updateAdminApplicationStatus,
  type AdminApplicationStatusUpdateResponse,
} from '../../services/adminApplications'
import { apiRequest, downloadApiFile } from '../../services/api'

const INDUSTRY_OPTIONS = [
  'Pharmaceutical',
  'Chemical',
  'Manufacturing',
  'BPO',
  'HR and Non-IT',
  'Other',
] as const

const EXPERIENCE_OPTIONS = [
  'Fresher',
  '0–1 Years',
  '1–2 Years',
  '2–5 Years',
  '5+ Years',
] as const

const TIMELINE_STAGES = [
  'Application Submitted',
  'Initial Review',
  'Shortlisted',
  'Interview Scheduled',
  'Final Decision',
] as const

interface ApplicationStatistics {
  totalApplications: number
  newApplications: number
  underReview: number
  shortlisted: number
  interviewsScheduled: number
  selectedCandidates: number
}

interface ApplicationFilters {
  candidate?: string
  job?: string
  company?: string
  industry?: string
  status?: AdminApplicationStatus
  experience?: string
  location?: string
  dateFrom?: string
  dateTo?: string
  sort: 'newest' | 'oldest'
}

interface ApplicationListResponse {
  applications: AdminApplicationRecord[]
  total: number
}

function formatApplicationDate(value: string): string {
  return new Date(value).toLocaleDateString('en-IN')
}

export function AdminApplications() {
  const [applications, setApplications] = useState<AdminApplicationRecord[]>([])
  const [total, setTotal] = useState(0)
  const [statistics, setStatistics] = useState<ApplicationStatistics | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [statisticsError, setStatisticsError] = useState<string | null>(null)
  const [candidateQuery, setCandidateQuery] = useState('')
  const [jobQuery, setJobQuery] = useState('')
  const [companyQuery, setCompanyQuery] = useState('')
  const [industry, setIndustry] = useState('')
  const [status, setStatus] = useState<AdminApplicationStatus | ''>('')
  const [experience, setExperience] = useState('')
  const [location, setLocation] = useState('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest')
  const [appliedFilters, setAppliedFilters] = useState<ApplicationFilters>({
    sort: 'newest',
  })
  const [selectedApplication, setSelectedApplication] =
    useState<AdminApplicationRecord | null>(null)
  const [isLoadingDetails, setIsLoadingDetails] = useState(false)
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false)
  const [isDownloadingResume, setIsDownloadingResume] = useState(false)
  const [detailsError, setDetailsError] = useState<string | null>(null)
  const [statusNotice, setStatusNotice] = useState<ApplicationStatusNotice | null>(null)
  const [modalStatusNotice, setModalStatusNotice] = useState<ApplicationStatusNotice | null>(null)

  const loadApplications = useCallback(async (filters: ApplicationFilters) => {
    setIsLoading(true)
    setError(null)
    try {
      const params = new URLSearchParams()
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.set(key, value)
      })
      const query = params.toString()
      const response = await apiRequest<ApplicationListResponse>(
        `/admin/applications${query ? `?${query}` : ''}`,
      )
      setApplications(response.applications)
      setTotal(response.total)
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Applications could not be loaded.',
      )
    } finally {
      setIsLoading(false)
    }
  }, [])

  const loadStatistics = useCallback(async () => {
    setStatisticsError(null)
    try {
      setStatistics(
        await apiRequest<ApplicationStatistics>('/admin/applications/stats'),
      )
    } catch (requestError) {
      setStatisticsError(
        requestError instanceof Error
          ? requestError.message
          : 'Application statistics could not be loaded.',
      )
    }
  }, [])

  useEffect(() => {
    void loadApplications({ sort: 'newest' })
    void loadStatistics()
  }, [loadApplications, loadStatistics])

  const currentFilters = (): ApplicationFilters => ({
    ...(candidateQuery.trim() ? { candidate: candidateQuery.trim() } : {}),
    ...(jobQuery.trim() ? { job: jobQuery.trim() } : {}),
    ...(companyQuery.trim() ? { company: companyQuery.trim() } : {}),
    ...(industry ? { industry } : {}),
    ...(status ? { status } : {}),
    ...(experience ? { experience } : {}),
    ...(location.trim() ? { location: location.trim() } : {}),
    ...(dateFrom ? { dateFrom } : {}),
    ...(dateTo ? { dateTo } : {}),
    sort: sortOrder,
  })

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const filters = currentFilters()
    setAppliedFilters(filters)
    void loadApplications(filters)
  }

  const clearFilters = () => {
    setCandidateQuery('')
    setJobQuery('')
    setCompanyQuery('')
    setIndustry('')
    setStatus('')
    setExperience('')
    setLocation('')
    setDateFrom('')
    setDateTo('')
    setSortOrder('newest')
    const filters: ApplicationFilters = { sort: 'newest' }
    setAppliedFilters(filters)
    void loadApplications(filters)
  }

  const openApplication = async (application: AdminApplicationRecord) => {
    setSelectedApplication(application)
    setDetailsError(null)
    setModalStatusNotice(null)
    setIsLoadingDetails(true)
    try {
      const details = await apiRequest<AdminApplicationRecord>(
        `/admin/applications/${application.id}`,
      )
      setSelectedApplication(details)
    } catch (requestError) {
      setDetailsError(
        requestError instanceof Error
          ? requestError.message
          : 'Application details could not be loaded.',
      )
    } finally {
      setIsLoadingDetails(false)
    }
  }

  const buildStatusNotice = (
    previousStatus: AdminApplicationStatus,
    updated: AdminApplicationStatusUpdateResponse,
  ): ApplicationStatusNotice => {
    const previousLabel = applicationStatusLabel(previousStatus)
    const nextLabel = applicationStatusLabel(updated.status)
    const recipient = updated.emailNotification.recipient || updated.email

    switch (updated.emailNotification.status) {
      case 'sent':
        return {
          tone: 'success',
          message: `Application status updated from ${previousLabel} to ${nextLabel}. Notification email sent to ${recipient}.`,
        }
      case 'failed':
        return {
          tone: 'warning',
          message: `Application status updated from ${previousLabel} to ${nextLabel}, but the notification email to ${recipient || 'the candidate'} failed to send.`,
        }
      case 'not_configured':
        return {
          tone: 'warning',
          message: `Application status updated from ${previousLabel} to ${nextLabel}, but no notification email was sent because SMTP is not configured on the server.`,
        }
      case 'skipped':
        return {
          tone: 'success',
          message: `Application status remains ${nextLabel}. No duplicate notification email was sent.`,
        }
    }
  }

  const handleStatusUpdate = async (nextStatus: AdminApplicationStatus) => {
    if (!selectedApplication) return
    const previousStatus = selectedApplication.status
    setIsUpdatingStatus(true)
    setDetailsError(null)
    setModalStatusNotice(null)
    try {
      const updated = await updateAdminApplicationStatus(
        selectedApplication.id,
        nextStatus,
      )
      const { emailNotification: _emailNotification, ...applicationRecord } = updated
      const notice = buildStatusNotice(previousStatus, updated)
      setSelectedApplication(applicationRecord)
      setApplications((current) =>
        current.map((application) =>
          application.id === applicationRecord.id ? applicationRecord : application,
        ),
      )
      setStatusNotice(notice)
      setModalStatusNotice(notice)
      await Promise.all([
        loadApplications(appliedFilters),
        loadStatistics(),
      ])
    } catch (requestError) {
      setDetailsError(
        requestError instanceof Error
          ? requestError.message
          : 'Application status could not be updated.',
      )
    } finally {
      setIsUpdatingStatus(false)
    }
  }

  const handleResumeDownload = async () => {
    if (!selectedApplication) return
    setIsDownloadingResume(true)
    setDetailsError(null)
    try {
      await downloadApiFile(
        `/admin/applications/${selectedApplication.id}/resume`,
        selectedApplication.resumeFileName,
      )
    } catch (requestError) {
      setDetailsError(
        requestError instanceof Error
          ? requestError.message
          : 'The resume could not be downloaded.',
      )
    } finally {
      setIsDownloadingResume(false)
    }
  }

  const statCards = [
    { label: 'Total Applications', value: statistics?.totalApplications, icon: FileText },
    { label: 'New Applications', value: statistics?.newApplications, icon: Inbox },
    { label: 'Under Review', value: statistics?.underReview, icon: Clock },
    { label: 'Shortlisted', value: statistics?.shortlisted, icon: CheckCircle2 },
    {
      label: 'Interviews Scheduled',
      value: statistics?.interviewsScheduled,
      icon: Calendar,
    },
    {
      label: 'Selected Candidates',
      value: statistics?.selectedCandidates,
      icon: UserCheck,
    },
  ] as const

  const inputClass =
    'h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-dark placeholder:text-text-secondary focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/20'

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <Card hoverable={false}>
        <h1 className="text-2xl font-bold text-primary">Manage Applications</h1>
        <p className="mt-1 text-sm text-text-secondary">
          Monitor candidate applications, review recruitment progress and coordinate
          hiring activities.
        </p>
      </Card>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {statCards.map(({ label, value, icon: Icon }) => (
          <Card key={label} hoverable={false} className="flex items-center gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
                {label}
              </p>
              <p className="mt-1 text-base font-bold text-primary">
                {value === undefined ? '—' : value}
              </p>
            </div>
          </Card>
        ))}
      </div>

      <Card hoverable={false}>
        <form onSubmit={handleSearch} className="space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary"
                aria-hidden="true"
              />
              <input
                type="text"
                value={candidateQuery}
                onChange={(event) => setCandidateQuery(event.target.value)}
                placeholder="Search by Candidate Name"
                aria-label="Search by Candidate Name"
                className={`${inputClass} pl-9`}
              />
            </div>

            <input
              type="text"
              value={jobQuery}
              onChange={(event) => setJobQuery(event.target.value)}
              placeholder="Search by Job Title"
              aria-label="Search by Job Title"
              className={inputClass}
            />

            <input
              type="text"
              value={companyQuery}
              onChange={(event) => setCompanyQuery(event.target.value)}
              placeholder="Search by Company Name"
              aria-label="Search by Company Name"
              className={inputClass}
            />

            <select
              value={industry}
              onChange={(event) => setIndustry(event.target.value)}
              aria-label="Filter by Industry"
              className={inputClass}
            >
              <option value="">All Industries</option>
              {INDUSTRY_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>

            <select
              value={status}
              onChange={(event) =>
                setStatus(
                  ADMIN_APPLICATION_STATUSES.find(
                    (option) => option === event.target.value,
                  ) ?? '',
                )
              }
              aria-label="Filter by Application Status"
              className={inputClass}
            >
              <option value="">All Statuses</option>
              {ADMIN_APPLICATION_STATUSES.map((option) => (
                <option key={option} value={option}>
                  {applicationStatusLabel(option)}
                </option>
              ))}
            </select>

            <select
              value={experience}
              onChange={(event) => setExperience(event.target.value)}
              aria-label="Filter by Experience"
              className={inputClass}
            >
              <option value="">All Experience Levels</option>
              {EXPERIENCE_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>

            <input
              type="text"
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              placeholder="Filter by Job Location"
              aria-label="Filter by Job Location"
              className={inputClass}
            />

            <select
              value={sortOrder}
              onChange={(event) =>
                setSortOrder(event.target.value === 'oldest' ? 'oldest' : 'newest')
              }
              aria-label="Sort applications"
              className={inputClass}
            >
              <option value="newest">Sort by Newest</option>
              <option value="oldest">Sort by Oldest</option>
            </select>

            <input
              type="date"
              value={dateFrom}
              onChange={(event) => setDateFrom(event.target.value)}
              aria-label="Application Date From"
              className={inputClass}
            />

            <input
              type="date"
              value={dateTo}
              onChange={(event) => setDateTo(event.target.value)}
              aria-label="Application Date To"
              className={inputClass}
            />
          </div>

          <div className="flex gap-2 pt-1">
            <Button type="submit" variant="primary" size="sm" disabled={isLoading}>
              {isLoading ? 'Searching…' : 'Search'}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={clearFilters}
              disabled={isLoading}
            >
              Clear Filters
            </Button>
          </div>
        </form>
      </Card>

      {statusNotice && (
        <div
          role={statusNotice.tone === 'warning' ? 'alert' : 'status'}
          className={`rounded-lg border p-3 text-sm ${
            statusNotice.tone === 'warning'
              ? 'border-error/30 bg-error/5 text-error'
              : 'border-secondary/30 bg-secondary/5 text-primary'
          }`}
        >
          {statusNotice.message}
        </div>
      )}
      {error && (
        <Card hoverable={false}>
          <p role="alert" className="text-sm text-error">
            {error}
          </p>
        </Card>
      )}
      {statisticsError && (
        <Card hoverable={false}>
          <p role="alert" className="text-sm text-error">
            {statisticsError}
          </p>
        </Card>
      )}

      {isLoading && (
        <Card hoverable={false}>
          <p role="status" className="text-sm text-text-secondary">
            Loading applications…
          </p>
        </Card>
      )}

      {!isLoading && applications.length > 0 ? (
        <Card hoverable={false} className="overflow-x-auto p-0">
          <table className="w-full min-w-[960px] text-left text-sm">
            <thead className="border-b border-border bg-background/70 text-xs font-semibold uppercase tracking-wider text-text-secondary">
              <tr>
                <th className="px-4 py-3.5">Application ID</th>
                <th className="px-4 py-3.5">Candidate Name</th>
                <th className="px-4 py-3.5">Job Title</th>
                <th className="px-4 py-3.5">Employer / Company</th>
                <th className="px-4 py-3.5">Industry</th>
                <th className="px-4 py-3.5">Application Date</th>
                <th className="px-4 py-3.5">Experience</th>
                <th className="px-4 py-3.5">Application Status</th>
                <th className="px-4 py-3.5">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {applications.map((application) => (
                <tr key={application.id}>
                  <td className="px-4 py-3.5 text-xs text-text-secondary">
                    {application.id}
                  </td>
                  <td className="px-4 py-3.5 font-semibold text-primary">
                    {application.candidateName}
                  </td>
                  <td className="px-4 py-3.5">{application.jobTitle}</td>
                  <td className="px-4 py-3.5">{application.companyName}</td>
                  <td className="px-4 py-3.5">{application.industry}</td>
                  <td className="px-4 py-3.5">
                    {formatApplicationDate(application.appliedDate)}
                  </td>
                  <td className="px-4 py-3.5">{application.experience}</td>
                  <td className="px-4 py-3.5">
                    <Badge variant="neutral">
                      {applicationStatusLabel(application.status)}
                    </Badge>
                  </td>
                  <td className="px-4 py-3.5">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => void openApplication(application)}
                    >
                      View Application
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="px-4 py-3 text-xs text-text-secondary">
            Showing {applications.length} of {total} applications
          </p>
        </Card>
      ) : (
        !isLoading && (
          <Card hoverable={false} className="py-14 text-center">
            <FileText
              className="mx-auto h-12 w-12 text-text-secondary"
              aria-hidden="true"
            />
            <h2 className="mt-4 text-xl font-bold text-primary">
              No Application Records Available
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-text-secondary">
              {total === 0
                ? 'Applications will appear here after candidates submit applications.'
                : 'No applications match the selected filters.'}
            </p>
          </Card>
        )
      )}

      <Card hoverable={false}>
        <h2 className="text-base font-bold text-primary">
          Application Progress Timeline (Workflow Preview)
        </h2>
        <p className="mt-1 text-xs text-text-secondary">
          This is a workflow preview of possible application stages, not the history of
          a real candidate.
        </p>
        <ol className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-5">
          {TIMELINE_STAGES.map((stage, index) => (
            <li
              key={stage}
              className="flex items-center gap-3 rounded-lg border border-border bg-background/60 p-3 sm:flex-col sm:text-center"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                {index + 1}
              </span>
              <span className="text-xs font-medium text-text-dark">{stage}</span>
            </li>
          ))}
        </ol>
      </Card>

      <AdminApplicationDetailsModal
        application={selectedApplication}
        onClose={() => {
          setSelectedApplication(null)
          setDetailsError(null)
          setModalStatusNotice(null)
        }}
        onStatusUpdate={handleStatusUpdate}
        onDownloadResume={handleResumeDownload}
        isUpdating={isUpdatingStatus}
        isDownloadingResume={isDownloadingResume}
        isLoading={isLoadingDetails}
        error={detailsError}
        statusNotice={modalStatusNotice}
      />
    </div>
  )
}
