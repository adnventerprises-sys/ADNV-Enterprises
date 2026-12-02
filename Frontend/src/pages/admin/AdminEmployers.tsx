import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Building2, CheckCircle2, Clock, Search, XCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { AdminEmployerDetailsModal } from '../../components/admin/AdminEmployerDetailsModal'
import { Badge, Button, Card } from '../../components/ui'
import {
  getAdminEmployers,
  getAdminEmployerStatistics,
  updateAdminEmployerStatus,
  type AdminEmployerRecord,
  type AdminEmployerStatus,
  type AdminEmployerStatistics,
} from '../../services/adminEmployers'

const INDUSTRY_OPTIONS = [
  'Pharmaceutical',
  'Chemical',
  'Manufacturing',
  'BPO',
  'HR & Corporate',
  'Other',
] as const

const COMPANY_TYPE_OPTIONS = [
  'Private Limited',
  'Public Limited',
  'Partnership',
  'Proprietorship',
  'LLP',
  'Other',
] as const

const STATUS_OPTIONS: AdminEmployerStatus[] = [
  'Active',
  'Pending Verification',
  'Inactive',
  'Suspended',
  'Rejected',
]

const EMPTY_STATISTICS: AdminEmployerStatistics = {
  totalEmployers: 0,
  activeEmployers: 0,
  pendingVerification: 0,
  inactiveEmployers: 0,
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'The request could not be completed.'
}

export function AdminEmployers() {
  const [employers, setEmployers] = useState<AdminEmployerRecord[]>([])
  const [statistics, setStatistics] = useState(EMPTY_STATISTICS)
  const [companyQuery, setCompanyQuery] = useState('')
  const [contactQuery, setContactQuery] = useState('')
  const [emailQuery, setEmailQuery] = useState('')
  const [industry, setIndustry] = useState('')
  const [companyType, setCompanyType] = useState('')
  const [location, setLocation] = useState('')
  const [status, setStatus] = useState('')
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'name'>('newest')
  const [selectedEmployer, setSelectedEmployer] =
    useState<AdminEmployerRecord | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState<string>()
  const [actionError, setActionError] = useState<string>()
  const [updatingEmployerId, setUpdatingEmployerId] = useState<string>()
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    setIsLoading(true)
    setLoadError(undefined)

    void Promise.all([
      getAdminEmployers(controller.signal),
      getAdminEmployerStatistics(controller.signal),
    ])
      .then(([nextEmployers, nextStatistics]) => {
        if (controller.signal.aborted) return
        setEmployers(nextEmployers)
        setStatistics(nextStatistics)
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) setLoadError(getErrorMessage(error))
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false)
      })

    return () => controller.abort()
  }, [refreshKey])

  const filteredEmployers = useMemo(() => {
    const cQ = companyQuery.trim().toLowerCase()
    const pQ = contactQuery.trim().toLowerCase()
    const eQ = emailQuery.trim().toLowerCase()
    const lQ = location.trim().toLowerCase()

    const filtered = employers.filter((emp) => {
      return (
        (!cQ || emp.companyName.toLowerCase().includes(cQ)) &&
        (!pQ || emp.contactPerson.toLowerCase().includes(pQ)) &&
        (!eQ || emp.officialEmail.toLowerCase().includes(eQ)) &&
        (!industry || emp.industry === industry) &&
        (!companyType || emp.companyType === companyType) &&
        (!lQ || emp.location.toLowerCase().includes(lQ)) &&
        (!status || emp.status === status)
      )
    })

    return [...filtered].sort((a, b) => {
      if (sortBy === 'name') return a.companyName.localeCompare(b.companyName)
      const timeA = Date.parse(a.registrationDate) || 0
      const timeB = Date.parse(b.registrationDate) || 0
      return sortBy === 'newest' ? timeB - timeA : timeA - timeB
    })
  }, [
    employers,
    companyQuery,
    contactQuery,
    emailQuery,
    industry,
    companyType,
    location,
    status,
    sortBy,
  ])

  const clearFilters = () => {
    setCompanyQuery('')
    setContactQuery('')
    setEmailQuery('')
    setIndustry('')
    setCompanyType('')
    setLocation('')
    setStatus('')
    setSortBy('newest')
  }

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
  }

  const handleStatusChange = async (
    employer: AdminEmployerRecord,
    nextStatus: AdminEmployerStatus,
  ) => {
    if (employer.status === nextStatus) return
    setUpdatingEmployerId(employer.id)
    setActionError(undefined)
    try {
      const updatedEmployer = await updateAdminEmployerStatus(employer.id, nextStatus)
      setEmployers((current) =>
        current.map((item) => (item.id === updatedEmployer.id ? updatedEmployer : item)),
      )
      setSelectedEmployer((current) =>
        current?.id === updatedEmployer.id ? updatedEmployer : current,
      )
      setRefreshKey((current) => current + 1)
    } catch (error) {
      setActionError(getErrorMessage(error))
    } finally {
      setUpdatingEmployerId(undefined)
    }
  }

  const statCards = [
    { label: 'Total Employers', value: statistics.totalEmployers, icon: Building2 },
    { label: 'Active Employers', value: statistics.activeEmployers, icon: CheckCircle2 },
    { label: 'Pending Verification', value: statistics.pendingVerification, icon: Clock },
    { label: 'Inactive Employers', value: statistics.inactiveEmployers, icon: XCircle },
  ] as const

  const inputClass =
    'h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-dark placeholder:text-text-secondary focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/20'

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header */}
      <Card hoverable={false}>
        <h1 className="text-2xl font-bold text-primary">Manage Employers</h1>
        <p className="mt-1 text-sm text-text-secondary">
          Review employer registrations, manage company profiles and organize employer
          accounts.
        </p>
      </Card>

      {loadError && (
        <Card hoverable={false}>
          <p role="alert" className="text-sm text-error">
            Could not load employer records: {loadError}
          </p>
        </Card>
      )}
      {actionError && (
        <Card hoverable={false}>
          <p role="alert" className="text-sm text-error">
            Could not update employer status: {actionError}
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
              value={contactQuery}
              onChange={(e) => setContactQuery(e.target.value)}
              placeholder="Search by Contact Person"
              aria-label="Search by Contact Person"
              className={inputClass}
            />

            <input
              type="text"
              value={emailQuery}
              onChange={(e) => setEmailQuery(e.target.value)}
              placeholder="Search by Email"
              aria-label="Search by Email"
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
              value={companyType}
              onChange={(e) => setCompanyType(e.target.value)}
              aria-label="Filter by Company Type"
              className={inputClass}
            >
              <option value="">All Company Types</option>
              {COMPANY_TYPE_OPTIONS.map((opt) => (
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
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              aria-label="Filter by Account Status"
              className={inputClass}
            >
              <option value="">All Account Statuses</option>
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as 'newest' | 'oldest' | 'name')
              }
              aria-label="Sort employers"
              className={inputClass}
            >
              <option value="newest">Sort by Newest</option>
              <option value="oldest">Sort by Oldest</option>
              <option value="name">Sort by Company Name</option>
            </select>
          </div>

          <div className="flex gap-2 pt-1">
            <Button type="submit" variant="primary" size="sm">
              Search
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={clearFilters}
            >
              Clear Filters
            </Button>
          </div>
        </form>
      </Card>

      {/* Employer Table or Empty State */}
      {isLoading ? (
        <Card hoverable={false} className="py-14 text-center text-sm text-text-secondary">
          Loading employer records...
        </Card>
      ) : filteredEmployers.length > 0 ? (
        <Card hoverable={false} className="overflow-x-auto p-0">
          <table className="w-full min-w-[960px] text-left text-sm">
            <thead className="border-b border-border bg-background/70 text-xs font-semibold uppercase tracking-wider text-text-secondary">
              <tr>
                <th className="px-4 py-3.5">Employer ID</th>
                <th className="px-4 py-3.5">Company Name</th>
                <th className="px-4 py-3.5">Contact Person</th>
                <th className="px-4 py-3.5">Industry</th>
                <th className="px-4 py-3.5">Official Email</th>
                <th className="px-4 py-3.5">Mobile Number</th>
                <th className="px-4 py-3.5">Location</th>
                <th className="px-4 py-3.5">Registration Date</th>
                <th className="px-4 py-3.5">Account Status</th>
                <th className="px-4 py-3.5">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredEmployers.map((emp) => (
                <tr key={emp.id}>
                  <td className="px-4 py-3.5 text-xs text-text-secondary">
                    {emp.id}
                  </td>
                  <td className="px-4 py-3.5 font-semibold text-primary">
                    {emp.companyName}
                  </td>
                  <td className="px-4 py-3.5">{emp.contactPerson}</td>
                  <td className="px-4 py-3.5">{emp.industry}</td>
                  <td className="px-4 py-3.5">{emp.officialEmail}</td>
                  <td className="px-4 py-3.5">{emp.mobile}</td>
                  <td className="px-4 py-3.5">{emp.location}</td>
                  <td className="px-4 py-3.5">{emp.registrationDate}</td>
                  <td className="px-4 py-3.5">
                    <div className="space-y-2">
                      <Badge variant="neutral">{emp.status}</Badge>
                      <select
                        value={emp.status}
                        onChange={(event) => {
                          const nextStatus = STATUS_OPTIONS.find(
                            (option) => option === event.target.value,
                          )
                          if (nextStatus) void handleStatusChange(emp, nextStatus)
                        }}
                        aria-label={`Update status for ${emp.companyName}`}
                        disabled={updatingEmployerId === emp.id}
                        className={`${inputClass} min-w-44`}
                      >
                        {STATUS_OPTIONS.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                      {updatingEmployerId === emp.id && (
                        <span className="text-xs text-text-secondary">Saving...</span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedEmployer(emp)}
                    >
                      View Company Profile
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      ) : (
        <Card hoverable={false} className="py-14 text-center">
          <Building2
            className="mx-auto h-12 w-12 text-text-secondary"
            aria-hidden="true"
          />
          <h2 className="mt-4 text-xl font-bold text-primary">
            {loadError ? 'Employer Records Unavailable' : 'No Employer Records Available'}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-text-secondary">
            {loadError
              ? 'Check the backend connection and administrator access, then try again.'
              : 'No employer profiles have been registered yet.'}
          </p>
          {!loadError && (
            <Link
              to="/register"
              className="mt-4 inline-block text-sm font-semibold text-secondary hover:underline"
            >
              Open employer registration
            </Link>
          )}
        </Card>
      )}

      <AdminEmployerDetailsModal
        employer={selectedEmployer}
        onClose={() => setSelectedEmployer(null)}
      />
    </div>
  )
}
