import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CheckCircle2,
  Clock,
  FileText,
  Inbox,
  Search,
  X,
  XCircle,
} from 'lucide-react'
import {
  ApplicationCard,
  type ApplicationRecord,
  type ApplicationStatus,
} from '../../components/candidate/ApplicationCard'
import { Badge, Button, Card } from '../../components/ui'
import {
  getCandidateApplications,
  type CandidateApplication,
} from '../../services/candidatePortal'

const STATUS_FILTERS: Array<'All Applications' | ApplicationStatus> = [
  'All Applications',
  'New',
  'Under Review',
  'Shortlisted',
  'Interview Scheduled',
  'Selected',
  'Rejected',
  'Withdrawn',
]

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Applications could not be loaded.'
}

function toApplicationRecord(application: CandidateApplication): ApplicationRecord {
  return {
    ...application,
    appliedDate: new Date(application.appliedDate).toLocaleDateString('en-IN'),
    message: application.message ?? undefined,
  }
}

export function MyApplications() {
  const [applications, setApplications] = useState<ApplicationRecord[]>([])
  const [statusFilter, setStatusFilter] = useState<
    'All Applications' | ApplicationStatus
  >('All Applications')
  const [searchQuery, setSearchQuery] = useState('')
  const [industryFilter, setIndustryFilter] = useState('')
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest')
  const [selectedApplication, setSelectedApplication] =
    useState<ApplicationRecord | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string>()

  useEffect(() => {
    const controller = new AbortController()
    void getCandidateApplications(sortOrder, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) {
          setApplications(result.map(toApplicationRecord))
          setError(undefined)
        }
      })
      .catch((requestError: unknown) => {
        if (!controller.signal.aborted) setError(getErrorMessage(requestError))
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false)
      })
    return () => controller.abort()
  }, [sortOrder])

  const industries = useMemo(
    () => [...new Set(applications.map((application) => application.industry))].sort(),
    [applications],
  )

  const filteredApplications = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return applications.filter((application) => {
      const matchesStatus =
        statusFilter === 'All Applications' || application.status === statusFilter
      const matchesQuery =
        !query ||
        application.jobTitle.toLowerCase().includes(query) ||
        application.companyName?.toLowerCase().includes(query)
      const matchesIndustry =
        !industryFilter || application.industry.toLowerCase() === industryFilter.toLowerCase()
      return matchesStatus && matchesQuery && matchesIndustry
    })
  }, [applications, statusFilter, searchQuery, industryFilter])

  const countForStatus = (statuses: ApplicationStatus[]) =>
    applications.filter((application) => statuses.includes(application.status)).length

  const summaryCards = [
    { label: 'Total Applications', value: applications.length, icon: FileText },
    { label: 'Under Review', value: countForStatus(['Under Review']), icon: Clock },
    {
      label: 'Shortlisted',
      value: countForStatus(['Shortlisted', 'Interview Scheduled']),
      icon: CheckCircle2,
    },
    { label: 'Rejected', value: countForStatus(['Rejected']), icon: XCircle },
  ] as const

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <Card hoverable={false}>
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-primary">My Applications</h1>
            <p className="mt-1 text-sm text-text-secondary">
              Track applications submitted while signed in to your candidate account.
            </p>
          </div>
          <Badge variant="neutral" className="shrink-0">
            {isLoading ? 'Loading applications' : `${applications.length} applications`}
          </Badge>
        </div>
      </Card>

      {error && (
        <Card hoverable={false}>
          <p role="alert" className="text-sm text-error">
            Your applications could not be loaded: {error}
          </p>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {summaryCards.map(({ label, value, icon: Icon }) => (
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

      <Card hoverable={false} className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {STATUS_FILTERS.map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                statusFilter === status
                  ? 'bg-primary text-white'
                  : 'border border-border bg-background text-text-secondary hover:text-text-dark'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search by job or company"
              aria-label="Search by job or company"
              className="h-10 w-full rounded-lg border border-border bg-surface pl-9 pr-3 text-sm text-text-dark placeholder:text-text-secondary focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/20"
            />
          </div>
          <select
            value={industryFilter}
            onChange={(event) => setIndustryFilter(event.target.value)}
            aria-label="Filter by industry"
            className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-dark focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/20"
          >
            <option value="">All Industries</option>
            {industries.map((industry) => (
              <option key={industry} value={industry}>{industry}</option>
            ))}
          </select>
          <select
            value={sortOrder}
            onChange={(event) =>
              setSortOrder(event.target.value === 'oldest' ? 'oldest' : 'newest')
            }
            aria-label="Sort by application date"
            className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-dark focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/20"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
          </select>
        </div>
      </Card>

      {isLoading ? (
        <Card hoverable={false} className="py-14 text-center text-sm text-text-secondary">
          Loading your applications...
        </Card>
      ) : filteredApplications.length ? (
        <div className="space-y-4">
          {filteredApplications.map((application) => (
            <ApplicationCard
              key={application.id}
              application={application}
              onViewDetails={setSelectedApplication}
            />
          ))}
        </div>
      ) : (
        <Card hoverable={false} className="py-14 text-center">
          <Inbox className="mx-auto h-12 w-12 text-text-secondary" aria-hidden="true" />
          <h2 className="mt-4 text-xl font-bold text-primary">
            {applications.length ? 'No Matching Applications' : 'No Applications Yet'}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-text-secondary">
            {applications.length
              ? 'Try changing your search or filters.'
              : 'Applications you submit while signed in will appear here. Guest applications are not linked to your account.'}
          </p>
          {!applications.length && (
            <div className="mt-6">
              <Link to="/jobs">
                <Button variant="primary" size="md">Browse Jobs</Button>
              </Link>
            </div>
          )}
        </Card>
      )}

      {selectedApplication && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="app-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <Card hoverable={false} className="w-full max-w-lg">
            <div className="flex items-start justify-between border-b border-border pb-3">
              <div>
                <h2 id="app-modal-title" className="text-lg font-bold text-primary">
                  {selectedApplication.jobTitle}
                </h2>
                <p className="text-xs text-text-secondary">
                  {selectedApplication.companyName} · {selectedApplication.industry} ·{' '}
                  {selectedApplication.location}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedApplication(null)}
                aria-label="Close modal"
                className="rounded-lg p-1 text-text-secondary hover:bg-background"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-sm">
              <p>
                <span className="font-semibold text-text-dark">Applied Date:</span>{' '}
                {selectedApplication.appliedDate}
              </p>
              <p>
                <span className="font-semibold text-text-dark">Current Status:</span>{' '}
                <Badge variant="neutral">{selectedApplication.status}</Badge>
              </p>
              {selectedApplication.message && (
                <p>
                  <span className="font-semibold text-text-dark">Cover Letter:</span>{' '}
                  {selectedApplication.message}
                </p>
              )}
              {selectedApplication.resumeFileName && (
                <p>
                  <span className="font-semibold text-text-dark">Resume:</span>{' '}
                  {selectedApplication.resumeFileName}
                </p>
              )}
            </div>
            <div className="mt-6 flex justify-end">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setSelectedApplication(null)}
              >
                Close
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}
