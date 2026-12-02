import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { CheckCircle2, ClipboardList, Clock, Search, Wrench } from 'lucide-react'
import {
  AdminRequirementDetailsModal,
  type AdminRequirementRecord,
  type AdminRequirementStatus,
} from '../../components/admin/AdminRequirementDetailsModal'
import { Badge, Button, Card } from '../../components/ui'
import {
  getAdminRequirement,
  getAdminRequirementStatistics,
  getAdminRequirements,
  updateAdminRequirementStatus,
  type RequirementFilters,
  type RequirementStatistics,
} from '../../services/employerRequirements'

const INDUSTRY_OPTIONS = [
  'Pharmaceutical',
  'Chemical',
  'Manufacturing',
  'BPO',
  'HR & Corporate',
  'HR and Corporate',
  'Other',
] as const

const EMPLOYMENT_OPTIONS = [
  'Full-time',
  'Part-time',
  'Contract',
  'Apprenticeship',
] as const

const PRIORITY_OPTIONS = ['Normal', 'Urgent'] as const

const STATUS_OPTIONS: AdminRequirementStatus[] = [
  'Submitted',
  'Pending Review',
  'In Progress',
  'Candidate Sourcing',
  'Interview Coordination',
  'Completed',
  'Rejected',
  'Closed',
]

const WORKFLOW_STEPS = [
  'Requirement Submitted',
  'Requirement Reviewed',
  'Recruitment Team Assigned',
  'Candidate Sourcing',
  'Interview Coordination',
  'Requirement Completed',
] as const

const EMPTY_STATISTICS: RequirementStatistics = {
  totalRequirements: 0,
  pendingReview: 0,
  inProgress: 0,
  completed: 0,
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'The request could not be completed.'
}

export function AdminRequirements() {
  const [requirements, setRequirements] = useState<AdminRequirementRecord[]>([])
  const [total, setTotal] = useState(0)
  const [statistics, setStatistics] = useState(EMPTY_STATISTICS)
  const [companyQuery, setCompanyQuery] = useState('')
  const [jobQuery, setJobQuery] = useState('')
  const [industry, setIndustry] = useState('')
  const [employmentType, setEmploymentType] = useState('')
  const [priority, setPriority] = useState('')
  const [status, setStatus] = useState('')
  const [location, setLocation] = useState('')
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest')
  const [selectedRequirement, setSelectedRequirement] =
    useState<AdminRequirementRecord | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isLoadingDetails, setIsLoadingDetails] = useState(false)
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false)
  const [error, setError] = useState<string>()
  const [detailsError, setDetailsError] = useState<string>()

  const currentFilters = (): RequirementFilters => ({
    ...(companyQuery.trim() ? { company: companyQuery.trim() } : {}),
    ...(jobQuery.trim() ? { job: jobQuery.trim() } : {}),
    ...(industry ? { industry } : {}),
    ...(employmentType
      ? {
          employmentType: {
            'Full-time': 'FULL_TIME',
            'Part-time': 'PART_TIME',
            Contract: 'CONTRACT',
            Apprenticeship: 'APPRENTICESHIP',
          }[employmentType] as RequirementFilters['employmentType'],
        }
      : {}),
    ...(priority
      ? { priority: priority === 'Urgent' ? 'URGENT' : 'NORMAL' }
      : {}),
    ...(status ? { status } : {}),
    ...(location.trim() ? { location: location.trim() } : {}),
    sort: sortOrder,
  })

  const loadRequirements = useCallback(async (filters: RequirementFilters, signal?: AbortSignal) => {
    setIsLoading(true)
    setError(undefined)
    try {
      const result = await getAdminRequirements(filters, signal)
      setRequirements(result.requirements)
      setTotal(result.total)
    } catch (requestError) {
      if (!signal?.aborted) setError(errorMessage(requestError))
    } finally {
      if (!signal?.aborted) setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    void Promise.all([
      getAdminRequirementStatistics(controller.signal),
      getAdminRequirements({ sort: 'newest' }, controller.signal),
    ])
      .then(([nextStatistics, result]) => {
        if (controller.signal.aborted) return
        setStatistics(nextStatistics)
        setRequirements(result.requirements)
        setTotal(result.total)
        setError(undefined)
      })
      .catch((requestError: unknown) => {
        if (!controller.signal.aborted) setError(errorMessage(requestError))
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false)
      })
    return () => controller.abort()
  }, [])

  const clearFilters = () => {
    setCompanyQuery('')
    setJobQuery('')
    setIndustry('')
    setEmploymentType('')
    setPriority('')
    setStatus('')
    setLocation('')
    setSortOrder('newest')
    void loadRequirements({ sort: 'newest' })
  }

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    void loadRequirements(currentFilters())
  }

  const openRequirement = async (requirement: AdminRequirementRecord) => {
    setSelectedRequirement(requirement)
    setDetailsError(undefined)
    setIsLoadingDetails(true)
    try {
      setSelectedRequirement(await getAdminRequirement(requirement.id))
    } catch (requestError) {
      setDetailsError(errorMessage(requestError))
    } finally {
      setIsLoadingDetails(false)
    }
  }

  const handleStatusUpdate = async (nextStatus: AdminRequirementStatus) => {
    if (!selectedRequirement) return
    setIsUpdatingStatus(true)
    setDetailsError(undefined)
    try {
      const updated = await updateAdminRequirementStatus(
        selectedRequirement.id,
        nextStatus,
      )
      setSelectedRequirement(updated)
      setRequirements((current) =>
        current.map((item) => (item.id === updated.id ? updated : item)),
      )
      const [nextStatistics] = await Promise.all([
        getAdminRequirementStatistics(),
        loadRequirements(currentFilters()),
      ])
      setStatistics(nextStatistics)
    } catch (requestError) {
      setDetailsError(errorMessage(requestError))
    } finally {
      setIsUpdatingStatus(false)
    }
  }

  const statCards = [
    { label: 'Total Requirements', value: statistics.totalRequirements, icon: ClipboardList },
    { label: 'Pending Review', value: statistics.pendingReview, icon: Clock },
    { label: 'In Progress', value: statistics.inProgress, icon: Wrench },
    { label: 'Completed', value: statistics.completed, icon: CheckCircle2 },
  ] as const

  const inputClass =
    'h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-dark placeholder:text-text-secondary focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/20'

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header */}
      <Card hoverable={false}>
        <h1 className="text-2xl font-bold text-primary">
          Manage Hiring Requirements
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Review employer hiring needs, organize recruitment requirements and
          coordinate staffing requests.
        </p>
        <p className="mt-3 text-xs font-medium text-text-secondary">
          Review requirements submitted through the public website or active employer
          accounts, and update their recruitment status.
        </p>
      </Card>

      {error && (
        <Card hoverable={false}>
          <p role="alert" className="text-sm text-error">
            Hiring requirements could not be loaded: {error}
          </p>
        </Card>
      )}

      {/* Statistics */}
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
        <form onSubmit={handleSearch} className="space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary"
                aria-hidden="true"
              />
              <input
                type="text"
                value={companyQuery}
                onChange={(e) => setCompanyQuery(e.target.value)}
                placeholder="Search by Company Name"
                aria-label="Search by Company Name"
                className={`${inputClass} pl-9`}
              />
            </div>

            <input
              type="text"
              value={jobQuery}
              onChange={(e) => setJobQuery(e.target.value)}
              placeholder="Search by Job Title"
              aria-label="Search by Job Title"
              className={inputClass}
            />

            <select
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              aria-label="Filter by Industry"
              className={inputClass}
            >
              <option value="">All Industries</option>
              {INDUSTRY_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>

            <select
              value={employmentType}
              onChange={(e) => setEmploymentType(e.target.value)}
              aria-label="Filter by Employment Type"
              className={inputClass}
            >
              <option value="">All Employment Types</option>
              {EMPLOYMENT_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>

            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              aria-label="Filter by Priority"
              className={inputClass}
            >
              <option value="">All Priorities</option>
              {PRIORITY_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              aria-label="Filter by Requirement Status"
              className={inputClass}
            >
              <option value="">All Statuses</option>
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>

            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Filter by Location"
              aria-label="Filter by Location"
              className={inputClass}
            />

            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as 'newest' | 'oldest')}
              aria-label="Sort requirements"
              className={inputClass}
            >
              <option value="newest">Sort by Newest</option>
              <option value="oldest">Sort by Oldest</option>
            </select>
          </div>

          <div className="flex gap-2 pt-1">
            <Button type="submit" variant="primary" size="sm" disabled={isLoading}>
              {isLoading ? 'Loading...' : 'Search'}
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

      {/* Requirements Table or Empty State */}
      {isLoading ? (
        <Card hoverable={false} className="py-14 text-center text-sm text-text-secondary">
          Loading hiring requirements...
        </Card>
      ) : requirements.length > 0 ? (
        <Card hoverable={false} className="overflow-x-auto p-0">
          <table className="w-full min-w-[960px] text-left text-sm">
            <thead className="border-b border-border bg-background/70 text-xs font-semibold uppercase tracking-wider text-text-secondary">
              <tr>
                <th className="px-4 py-3.5">Requirement ID</th>
                <th className="px-4 py-3.5">Source</th>
                <th className="px-4 py-3.5">Company Name</th>
                <th className="px-4 py-3.5">Job Title</th>
                <th className="px-4 py-3.5">Industry</th>
                <th className="px-4 py-3.5">Openings</th>
                <th className="px-4 py-3.5">Employment Type</th>
                <th className="px-4 py-3.5">Location</th>
                <th className="px-4 py-3.5">Priority</th>
                <th className="px-4 py-3.5">Submission Date</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {requirements.map((req) => (
                <tr key={req.id}>
                  <td className="px-4 py-3.5 text-xs text-text-secondary">
                    {req.id}
                  </td>
                  <td className="px-4 py-3.5">{req.source}</td>
                  <td className="px-4 py-3.5 font-semibold text-primary">
                    {req.companyName}
                  </td>
                  <td className="px-4 py-3.5">{req.jobTitle}</td>
                  <td className="px-4 py-3.5">{req.industry}</td>
                  <td className="px-4 py-3.5">{req.openings}</td>
                  <td className="px-4 py-3.5">{req.employmentType}</td>
                  <td className="px-4 py-3.5">{req.jobLocation}</td>
                  <td className="px-4 py-3.5">{req.priority}</td>
                  <td className="px-4 py-3.5">{req.submissionDate}</td>
                  <td className="px-4 py-3.5">
                    <Badge variant="neutral">{req.status}</Badge>
                  </td>
                  <td className="px-4 py-3.5">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => void openRequirement(req)}
                    >
                      View Requirement
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="px-4 py-3 text-xs text-text-secondary">
            Showing {requirements.length} of {total} requirements
          </p>
        </Card>
      ) : (
        <Card hoverable={false} className="py-14 text-center">
          <ClipboardList
            className="mx-auto h-12 w-12 text-text-secondary"
            aria-hidden="true"
          />
          <h2 className="mt-4 text-xl font-bold text-primary">
            No Hiring Requirements Available
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-text-secondary">
            {total === 0
              ? 'Public website and employer-portal hiring requirements will appear here.'
              : 'No requirements match the selected filters.'}
          </p>
        </Card>
      )}

      {/* Requirement Workflow Timeline Preview */}
      <Card hoverable={false}>
        <h2 className="text-base font-bold text-primary">
          Requirement Workflow Timeline (Workflow Preview)
        </h2>
        <p className="mt-1 text-xs text-text-secondary">
          This is a workflow preview of possible requirement stages, not the history
          of a real requirement.
        </p>
        <ol className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
          {WORKFLOW_STEPS.map((step, index) => (
            <li
              key={step}
              className="flex items-center gap-3 rounded-lg border border-border bg-background/60 p-3 lg:flex-col lg:text-center"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                {index + 1}
              </span>
              <span className="text-xs font-medium text-text-dark">{step}</span>
            </li>
          ))}
        </ol>
      </Card>

      <AdminRequirementDetailsModal
        requirement={selectedRequirement}
        onClose={() => {
          setSelectedRequirement(null)
          setDetailsError(undefined)
        }}
        onStatusUpdate={handleStatusUpdate}
        isUpdating={isUpdatingStatus}
        isLoading={isLoadingDetails}
        error={detailsError}
      />
    </div>
  )
}
