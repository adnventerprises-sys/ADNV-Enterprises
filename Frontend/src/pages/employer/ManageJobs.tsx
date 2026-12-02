import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Briefcase,
  CheckCircle2,
  FileEdit,
  Inbox,
  PlusCircle,
  Search,
  XCircle,
} from 'lucide-react'
import { Badge, Button, Card } from '../../components/ui'
import {
  type AdminJobRecord,
} from '../../services/adminJobs'
import { getEmployerJobs } from '../../services/employerJobs'

type EmployerJobStatus = AdminJobRecord['status']

const INDUSTRY_OPTIONS = [
  'Pharmaceutical',
  'Chemical',
  'Manufacturing',
  'BPO',
  'HR & Corporate',
  'Other',
] as const

const STATUS_OPTIONS: EmployerJobStatus[] = [
  'Draft',
  'Pending Review',
  'Active',
  'Paused',
  'Closed',
  'Rejected',
]

const EMPLOYMENT_OPTIONS = [
  'Full-time',
  'Part-time',
  'Contract',
  'Apprenticeship',
  'Temporary',
] as const

const STATUS_BADGE_MAP: Record<EmployerJobStatus, 'primary' | 'success' | 'neutral'> = {
  Draft: 'neutral',
  'Pending Review': 'neutral',
  Active: 'success',
  Paused: 'neutral',
  Closed: 'neutral',
  Rejected: 'neutral',
}

export function ManageJobs() {
  const [jobs, setJobs] = useState<AdminJobRecord[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    getEmployerJobs(controller.signal)
      .then(setJobs)
      .catch((requestError: unknown) => {
        if (!controller.signal.aborted) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : 'Your job postings could not be loaded.',
          )
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false)
      })
    return () => controller.abort()
  }, [])

  const [searchQuery, setSearchQuery] = useState('')
  const [industry, setIndustry] = useState('')
  const [status, setStatus] = useState('')
  const [employmentType, setEmploymentType] = useState('')
  const [location, setLocation] = useState('')
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'title'>('newest')

  const filteredJobs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const filtered = jobs.filter((job) => {
      const matchesQ = !q || job.title.toLowerCase().includes(q)
      const matchesInd = !industry || job.industry === industry
      const matchesStatus = !status || job.status === status
      const matchesType = !employmentType || job.employmentType === employmentType
      const matchesLoc =
        !location.trim() ||
        job.location.toLowerCase().includes(location.trim().toLowerCase())
      return matchesQ && matchesInd && matchesStatus && matchesType && matchesLoc
    })

    return [...filtered].sort((a, b) => {
      if (sortBy === 'title') return a.title.localeCompare(b.title)
      const timeA = Date.parse(a.postedDate) || 0
      const timeB = Date.parse(b.postedDate) || 0
      return sortBy === 'newest' ? timeB - timeA : timeA - timeB
    })
  }, [jobs, searchQuery, industry, status, employmentType, location, sortBy])

  const statCards = [
    { label: 'Total Jobs', value: jobs.length, icon: Briefcase },
    {
      label: 'Active Jobs',
      value: jobs.filter((job) => job.status === 'Active').length,
      icon: CheckCircle2,
    },
    {
      label: 'Draft Jobs',
      value: jobs.filter((job) => job.status === 'Draft').length,
      icon: FileEdit,
    },
    {
      label: 'Closed Jobs',
      value: jobs.filter((job) => job.status === 'Closed').length,
      icon: XCircle,
    },
  ] as const

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Page Header */}
      <Card hoverable={false}>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-primary">Manage Jobs</h1>
            <p className="mt-1 text-sm text-text-secondary">
              View and manage your recruitment requirements.
            </p>
          </div>
          <Link to="/employer/post-job">
            <Button variant="primary" size="md">
              <PlusCircle className="h-4 w-4" aria-hidden="true" />
              <span>Post a New Job</span>
            </Button>
          </Link>
        </div>
      </Card>

      {/* Job Statistics */}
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
              <p className="mt-1 text-base font-bold text-primary">{value}</p>
            </div>
          </Card>
        ))}
      </div>

      {/* Search & Filters */}
      <Card hoverable={false}>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <div className="relative lg:col-span-2">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by job title or keyword"
              aria-label="Search by job title or keyword"
              className="h-10 w-full rounded-lg border border-border bg-surface pl-9 pr-3 text-sm text-text-dark"
            />
          </div>

          <select
            value={industry}
            onChange={(e) => setIndustry(e.target.value)}
            aria-label="Filter by industry"
            className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-dark"
          >
            <option value="">All Industries</option>
            {INDUSTRY_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            aria-label="Filter by status"
            className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-dark"
          >
            <option value="">All Statuses</option>
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>

          <select
            value={employmentType}
            onChange={(e) => setEmploymentType(e.target.value)}
            aria-label="Filter by employment type"
            className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-dark"
          >
            <option value="">All Types</option>
            {EMPLOYMENT_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) =>
              setSortBy(e.target.value as 'newest' | 'oldest' | 'title')
            }
            aria-label="Sort jobs"
            className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-dark"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="title">Job Title A–Z</option>
          </select>
        </div>

        <div className="mt-3">
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Filter by location (e.g. Hyderabad)"
            aria-label="Filter by location"
            className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-dark sm:max-w-xs"
          />
        </div>
      </Card>

      {error && (
        <Card hoverable={false}>
          <p role="alert" className="text-sm text-error">{error}</p>
        </Card>
      )}

      {isLoading && (
        <Card hoverable={false}>
          <p role="status" className="text-sm text-text-secondary">
            Loading your job postings…
          </p>
        </Card>
      )}

      {/* Job Listing Table or Empty State */}
      {!isLoading && !error && filteredJobs.length > 0 ? (
        <Card hoverable={false} className="overflow-x-auto p-0">
          <table className="w-full min-w-[800px] text-left text-sm">
            <thead className="border-b border-border bg-background/70 text-xs font-semibold uppercase tracking-wider text-text-secondary">
              <tr>
                <th className="px-4 py-3.5">Job Title</th>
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
              {filteredJobs.map((job) => (
                <tr key={job.id}>
                  <td className="px-4 py-3.5 font-semibold text-primary">
                    {job.title}
                  </td>
                  <td className="px-4 py-3.5">{job.industry}</td>
                  <td className="px-4 py-3.5">{job.location}</td>
                  <td className="px-4 py-3.5">{job.employmentType}</td>
                  <td className="px-4 py-3.5">{job.postedDate}</td>
                  <td className="px-4 py-3.5">{job.applicationsCount}</td>
                  <td className="px-4 py-3.5">
                    <Badge variant={STATUS_BADGE_MAP[job.status]}>
                      {job.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3.5">
                    {job.status === 'Active' ? (
                      <Link
                        to={`/jobs/${job.id}`}
                        className="text-xs font-semibold text-secondary hover:underline"
                      >
                        View listing
                      </Link>
                    ) : (
                      <span className="text-xs text-text-secondary">
                        {job.status === 'Pending Review'
                          ? 'Awaiting admin review'
                          : 'Not publicly listed'}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      ) : !isLoading && !error ? (
        <Card hoverable={false} className="py-14 text-center">
          <Inbox className="mx-auto h-12 w-12 text-text-secondary" aria-hidden="true" />
          <h2 className="mt-4 text-xl font-bold text-primary">
            No Job Postings Available
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-text-secondary">
            {jobs.length === 0
              ? 'Post a job to submit it for review. Approved active jobs appear in Find Jobs.'
              : 'No postings match the selected filters.'}
          </p>
          <div className="mt-6">
            <Link to="/employer/post-job">
              <Button variant="primary" size="md">
                Post a New Job
              </Button>
            </Link>
          </div>
        </Card>
      ) : null}
    </div>
  )
}
