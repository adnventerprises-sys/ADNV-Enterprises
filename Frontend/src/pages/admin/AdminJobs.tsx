import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  Briefcase,
  CheckCircle2,
  Clock,
  Inbox,
  PlusCircle,
  Search,
  X,
  XCircle,
} from 'lucide-react'
import { Badge, Button, Card } from '../../components/ui'
import {
  getAdminJob,
  getAdminJobs,
  getAdminJobStatistics,
  updateAdminJobStatus,
  type AdminEmploymentType,
  type AdminJobDetails,
  type AdminJobQuery,
  type AdminJobRecord,
  type AdminJobStatistics,
  type AdminJobStatus,
} from '../../services/adminJobs'

const INDUSTRY_OPTIONS = [
  'Pharmaceutical',
  'Chemical',
  'Manufacturing',
  'BPO',
  'HR & Corporate',
  'Other',
] as const

const STATUS_OPTIONS: AdminJobStatus[] = [
  'DRAFT',
  'PENDING_REVIEW',
  'ACTIVE',
  'PAUSED',
  'CLOSED',
  'REJECTED',
]

const SORT_OPTIONS: AdminJobQuery['sortBy'][] = ['newest', 'oldest', 'title']

const STATUS_LABELS: Record<AdminJobStatus, string> = {
  DRAFT: 'Draft',
  PENDING_REVIEW: 'Pending Review',
  ACTIVE: 'Active',
  PAUSED: 'Paused',
  CLOSED: 'Closed',
  REJECTED: 'Rejected',
}

const STATUS_CODES_BY_LABEL: Record<AdminJobRecord['status'], AdminJobStatus> = {
  Draft: 'DRAFT',
  'Pending Review': 'PENDING_REVIEW',
  Active: 'ACTIVE',
  Paused: 'PAUSED',
  Closed: 'CLOSED',
  Rejected: 'REJECTED',
}

const STATUS_BADGE_MAP: Record<AdminJobStatus, 'primary' | 'success' | 'neutral'> = {
  DRAFT: 'neutral',
  PENDING_REVIEW: 'primary',
  ACTIVE: 'success',
  PAUSED: 'neutral',
  CLOSED: 'neutral',
  REJECTED: 'neutral',
}

const EMPLOYMENT_OPTIONS: {
  value: AdminEmploymentType
  label: string
}[] = [
  { value: 'FULL_TIME', label: 'Full-time' },
  { value: 'PART_TIME', label: 'Part-time' },
  { value: 'CONTRACT', label: 'Contract' },
  { value: 'APPRENTICESHIP', label: 'Apprenticeship' },
  { value: 'TEMPORARY', label: 'Temporary' },
]

interface JobFilters {
  title: string
  keyword: string
  industry: string
  status: AdminJobStatus | ''
  employmentType: AdminEmploymentType | ''
  location: string
  postedDate: string
}

const EMPTY_FILTERS: JobFilters = {
  title: '',
  keyword: '',
  industry: '',
  status: '',
  employmentType: '',
  location: '',
  postedDate: '',
}

const EMPTY_STATISTICS: AdminJobStatistics = {
  totalJobs: 0,
  activeJobs: 0,
  pendingReviewJobs: 0,
  closedJobs: 0,
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'The request could not be completed.'
}

export function AdminJobs() {
  const [jobs, setJobs] = useState<AdminJobRecord[]>([])
  const [statistics, setStatistics] = useState(EMPTY_STATISTICS)
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [appliedFilters, setAppliedFilters] = useState(EMPTY_FILTERS)
  const [sortBy, setSortBy] = useState<AdminJobQuery['sortBy']>('newest')
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState<string>()
  const [actionError, setActionError] = useState<string>()
  const [updatingJobId, setUpdatingJobId] = useState<string>()
  const [viewingJobRecord, setViewingJobRecord] = useState<AdminJobRecord>()
  const [viewingJob, setViewingJob] = useState<AdminJobDetails>()
  const [isLoadingViewedJob, setIsLoadingViewedJob] = useState(false)
  const [viewError, setViewError] = useState<string>()
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    setIsLoading(true)
    setLoadError(undefined)

    const query: AdminJobQuery = {
      sortBy,
      ...(appliedFilters.title.trim()
        ? { title: appliedFilters.title.trim() }
        : {}),
      ...(appliedFilters.keyword.trim()
        ? { keyword: appliedFilters.keyword.trim() }
        : {}),
      ...(appliedFilters.industry ? { industry: appliedFilters.industry } : {}),
      ...(appliedFilters.status ? { status: appliedFilters.status } : {}),
      ...(appliedFilters.employmentType
        ? { employmentType: appliedFilters.employmentType }
        : {}),
      ...(appliedFilters.location.trim()
        ? { location: appliedFilters.location.trim() }
        : {}),
      ...(appliedFilters.postedDate
        ? { postedDate: appliedFilters.postedDate }
        : {}),
    }

    void Promise.all([
      getAdminJobs(query, controller.signal),
      getAdminJobStatistics(controller.signal),
    ])
      .then(([nextJobs, nextStatistics]) => {
        if (controller.signal.aborted) return
        setJobs(nextJobs)
        setStatistics(nextStatistics)
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) setLoadError(getErrorMessage(error))
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false)
      })

    return () => controller.abort()
  }, [appliedFilters, refreshKey, sortBy])

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setAppliedFilters({ ...filters })
  }

  const clearFilters = () => {
    setFilters(EMPTY_FILTERS)
    setAppliedFilters(EMPTY_FILTERS)
    setSortBy('newest')
  }

  const handleStatusChange = async (
    job: AdminJobRecord,
    status: AdminJobStatus,
  ) => {
    if (job.status === STATUS_LABELS[status]) return
    setUpdatingJobId(job.id)
    setActionError(undefined)
    try {
      await updateAdminJobStatus(job.id, status)
      setRefreshKey((current) => current + 1)
    } catch (error) {
      setActionError(getErrorMessage(error))
    } finally {
      setUpdatingJobId(undefined)
    }
  }

  const handleViewJob = async (job: AdminJobRecord) => {
    setViewingJobRecord(job)
    setViewingJob(undefined)
    setViewError(undefined)
    setIsLoadingViewedJob(true)
    try {
      setViewingJob(await getAdminJob(job.id))
    } catch (error) {
      setViewError(getErrorMessage(error))
    } finally {
      setIsLoadingViewedJob(false)
    }
  }

  const closeJobView = () => {
    setViewingJobRecord(undefined)
    setViewingJob(undefined)
    setViewError(undefined)
  }

  const statCards = [
    { label: 'Total Jobs', value: statistics.totalJobs, icon: Briefcase },
    { label: 'Active Jobs', value: statistics.activeJobs, icon: CheckCircle2 },
    {
      label: 'Pending Review',
      value: statistics.pendingReviewJobs,
      icon: Clock,
    },
    { label: 'Closed Jobs', value: statistics.closedJobs, icon: XCircle },
  ] as const

  const inputClass =
    'h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-dark placeholder:text-text-secondary focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/20'

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <Card hoverable={false}>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-primary">Manage Job Postings</h1>
            <p className="mt-1 text-sm text-text-secondary">
              Review, organize and manage recruitment opportunities.
            </p>
          </div>
          <Link to="/admin/jobs/new">
            <Button variant="primary" size="md">
              <PlusCircle className="h-4 w-4" aria-hidden="true" />
              <span>Add New Job</span>
            </Button>
          </Link>
        </div>
      </Card>

      {loadError && (
        <div role="alert" className="rounded-lg border border-error/30 bg-error/5 p-3.5 text-sm text-error">
          Could not load job postings: {loadError}
        </div>
      )}
      {actionError && (
        <div role="alert" className="rounded-lg border border-error/30 bg-error/5 p-3.5 text-sm text-error">
          Could not update job status: {actionError}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
                {isLoading ? '…' : value}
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
                value={filters.title}
                onChange={(event) =>
                  setFilters((current) => ({ ...current, title: event.target.value }))
                }
                placeholder="Search by Job Title"
                aria-label="Search by Job Title"
                className={`${inputClass} pl-9`}
              />
            </div>
            <input
              type="text"
              value={filters.keyword}
              onChange={(event) =>
                setFilters((current) => ({ ...current, keyword: event.target.value }))
              }
              placeholder="Search by Keyword"
              aria-label="Search by Keyword"
              className={inputClass}
            />
            <select
              value={filters.industry}
              onChange={(event) =>
                setFilters((current) => ({ ...current, industry: event.target.value }))
              }
              aria-label="Industry"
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
              value={filters.status}
              onChange={(event) => {
                const status = STATUS_OPTIONS.find((item) => item === event.target.value)
                if (status) setFilters((current) => ({ ...current, status }))
                else setFilters((current) => ({ ...current, status: '' }))
              }}
              aria-label="Job Status"
              className={inputClass}
            >
              <option value="">All Statuses</option>
              {STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {STATUS_LABELS[status]}
                </option>
              ))}
            </select>
            <select
              value={filters.employmentType}
              onChange={(event) => {
                const employmentType = EMPLOYMENT_OPTIONS.find(
                  (item) => item.value === event.target.value,
                )?.value
                setFilters((current) => ({
                  ...current,
                  employmentType: employmentType ?? '',
                }))
              }}
              aria-label="Employment Type"
              className={inputClass}
            >
              <option value="">All Employment Types</option>
              {EMPLOYMENT_OPTIONS.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={filters.location}
              onChange={(event) =>
                setFilters((current) => ({ ...current, location: event.target.value }))
              }
              placeholder="Location"
              aria-label="Location"
              className={inputClass}
            />
            <input
              type="date"
              value={filters.postedDate}
              onChange={(event) =>
                setFilters((current) => ({ ...current, postedDate: event.target.value }))
              }
              aria-label="Posted Date"
              className={inputClass}
            />
            <select
              value={sortBy}
              onChange={(event) => {
                const nextSort = SORT_OPTIONS.find(
                  (item) => item === event.target.value,
                )
                if (nextSort) setSortBy(nextSort)
              }}
              aria-label="Sort jobs"
              className={inputClass}
            >
              <option value="newest">Sort by Newest</option>
              <option value="oldest">Sort by Oldest</option>
              <option value="title">Sort by Job Title</option>
            </select>
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            <Button type="submit" variant="primary" size="sm">
              Search
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={clearFilters}>
              Clear Filters
            </Button>
          </div>
        </form>
      </Card>

      {isLoading ? (
        <Card hoverable={false} className="py-14 text-center text-sm text-text-secondary">
          Loading job postings...
        </Card>
      ) : jobs.length > 0 ? (
        <Card hoverable={false} className="overflow-x-auto p-0">
          <table className="w-full min-w-[960px] text-left text-sm">
            <thead className="border-b border-border bg-background/70 text-xs font-semibold uppercase tracking-wider text-text-secondary">
              <tr>
                <th className="px-4 py-3.5">Job ID</th>
                <th className="px-4 py-3.5">Job Title</th>
                <th className="px-4 py-3.5">Employer / Company</th>
                <th className="px-4 py-3.5">Industry</th>
                <th className="px-4 py-3.5">Location</th>
                <th className="px-4 py-3.5">Employment Type</th>
                <th className="px-4 py-3.5">Posted Date</th>
                <th className="px-4 py-3.5">Applications</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {jobs.map((job) => (
                <tr key={job.id}>
                  <td className="px-4 py-3.5 text-xs text-text-secondary">
                    {job.id.slice(0, 8)}
                  </td>
                  <td className="px-4 py-3.5 font-semibold text-primary">
                    {job.title}
                  </td>
                  <td className="px-4 py-3.5">{job.employer}</td>
                  <td className="px-4 py-3.5">{job.industry}</td>
                  <td className="px-4 py-3.5">{job.location}</td>
                  <td className="px-4 py-3.5">{job.employmentType}</td>
                  <td className="px-4 py-3.5">{job.postedDate}</td>
                  <td className="px-4 py-3.5">{job.applicationsCount}</td>
                  <td className="px-4 py-3.5">
                    <Badge variant={STATUS_BADGE_MAP[STATUS_CODES_BY_LABEL[job.status]]}>
                      {job.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex flex-col items-start gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => void handleViewJob(job)}
                      >
                        View
                      </Button>
                      <Link to={`/admin/jobs/${encodeURIComponent(job.id)}/edit`}>
                        <Button type="button" variant="outline" size="sm">
                          Edit
                        </Button>
                      </Link>
                      <select
                        value={STATUS_CODES_BY_LABEL[job.status]}
                        disabled={updatingJobId === job.id}
                        aria-label={`Update status for ${job.title}`}
                        onChange={(event) => {
                          const status = STATUS_OPTIONS.find(
                            (item) => item === event.target.value,
                          )
                          if (status) void handleStatusChange(job, status)
                        }}
                        className="h-9 rounded-lg border border-border bg-surface px-2 text-sm text-text-dark"
                      >
                        {STATUS_OPTIONS.map((status) => (
                          <option key={status} value={status}>
                            {STATUS_LABELS[status]}
                          </option>
                        ))}
                      </select>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      ) : (
        <Card hoverable={false} className="py-14 text-center">
          <Inbox className="mx-auto h-12 w-12 text-text-secondary" aria-hidden="true" />
          <h2 className="mt-4 text-xl font-bold text-primary">
            No Job Postings Available
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-text-secondary">
            {loadError
              ? 'Job postings could not be loaded. Check the API connection and try again.'
              : 'No job postings match the selected filters.'}
          </p>
        </Card>
      )}

      {viewingJobRecord && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-job-view-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <Card
            hoverable={false}
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto"
          >
            <div className="flex items-start justify-between border-b border-border pb-3">
              <div>
                <p className="text-sm text-text-secondary">
                  {viewingJobRecord.employer}
                </p>
                <h2
                  id="admin-job-view-title"
                  className="text-xl font-bold text-primary"
                >
                  {viewingJob?.title ?? viewingJobRecord.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeJobView}
                aria-label="Close job details"
                className="rounded-lg p-1 text-text-secondary hover:bg-background"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {isLoadingViewedJob ? (
              <p className="py-8 text-sm text-text-secondary">Loading job details...</p>
            ) : viewError ? (
              <p role="alert" className="py-8 text-sm text-error">
                Could not load job details: {viewError}
              </p>
            ) : viewingJob ? (
              <div className="mt-4 space-y-3 text-sm text-text-dark">
                <p>
                  <strong>Industry / Category:</strong> {viewingJob.industry} /{' '}
                  {viewingJob.jobCategory}
                </p>
                <p>
                  <strong>Location:</strong> {viewingJob.workLocation},{' '}
                  {viewingJob.city}, {viewingJob.state}
                </p>
                <p>
                  <strong>Employment:</strong>{' '}
                  {viewingJob.employmentType.replace('_', ' ')} ({viewingJob.workMode.replace('_', ' ')})
                </p>
                <p>
                  <strong>Deadline:</strong> {viewingJob.applicationDeadline}
                </p>
                <p>
                  <strong>Status:</strong> {STATUS_LABELS[viewingJob.status]}
                </p>
                <div>
                  <strong>Description</strong>
                  <p className="mt-1 whitespace-pre-wrap text-text-secondary">
                    {viewingJob.description}
                  </p>
                </div>
                <div>
                  <strong>Responsibilities</strong>
                  <p className="mt-1 whitespace-pre-wrap text-text-secondary">
                    {viewingJob.responsibilities}
                  </p>
                </div>
                <div>
                  <strong>Required skills</strong>
                  <p className="mt-1 whitespace-pre-wrap text-text-secondary">
                    {viewingJob.requiredSkills}
                  </p>
                </div>
                <div className="flex justify-end border-t border-border pt-4">
                  <Link
                    to={`/admin/jobs/${encodeURIComponent(viewingJob.id)}/edit`}
                  >
                    <Button type="button" variant="primary" size="sm">
                      Edit Job
                    </Button>
                  </Link>
                </div>
              </div>
            ) : null}
          </Card>
        </div>
      )}
    </div>
  )
}
