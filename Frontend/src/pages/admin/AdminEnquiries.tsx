import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { CheckCircle2, Clock, Inbox, Mail, Search } from 'lucide-react'
import {
  EnquiryDetailsModal,
  type AdminEnquiryRecord,
  type AdminEnquiryStatus,
} from '../../components/admin/EnquiryDetailsModal'
import { Badge, Button, Card } from '../../components/ui'
import {
  enquiryTypeValue,
  getAdminEnquiries,
  getAdminEnquiry,
  getAdminEnquiryStatistics,
  updateAdminEnquiry,
  type EnquiryFilters,
  type EnquiryStatistics,
} from '../../services/enquiries'

const ENQUIRY_TYPES = [
  'Job Seeker',
  'Employer',
  'Recruitment Services',
  'General Enquiry',
] as const

const STATUS_OPTIONS: AdminEnquiryStatus[] = [
  'New',
  'In Progress',
  'Awaiting Response',
  'Resolved',
  'Closed',
]

const WORKFLOW_STEPS = [
  'Enquiry Submitted',
  'Enquiry Reviewed',
  'Response Prepared',
  'Response Sent',
  'Enquiry Resolved',
] as const

const EMPTY_STATISTICS: EnquiryStatistics = {
  totalEnquiries: 0,
  newEnquiries: 0,
  inProgress: 0,
  resolved: 0,
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'The request could not be completed.'
}

export function AdminEnquiries() {
  const [enquiries, setEnquiries] = useState<AdminEnquiryRecord[]>([])
  const [total, setTotal] = useState(0)
  const [statistics, setStatistics] = useState(EMPTY_STATISTICS)
  const [nameQuery, setNameQuery] = useState('')
  const [emailQuery, setEmailQuery] = useState('')
  const [subjectQuery, setSubjectQuery] = useState('')
  const [enquiryType, setEnquiryType] = useState('')
  const [status, setStatus] = useState<AdminEnquiryStatus | ''>('')
  const [dateFilter, setDateFilter] = useState('')
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest')
  const [selectedEnquiry, setSelectedEnquiry] =
    useState<AdminEnquiryRecord | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string>()
  const [detailsError, setDetailsError] = useState<string>()

  const currentFilters = (): EnquiryFilters => ({
    ...(nameQuery.trim() ? { name: nameQuery.trim() } : {}),
    ...(emailQuery.trim() ? { email: emailQuery.trim() } : {}),
    ...(subjectQuery.trim() ? { subject: subjectQuery.trim() } : {}),
    ...(enquiryType && enquiryTypeValue(enquiryType)
      ? { enquiryType: enquiryTypeValue(enquiryType) }
      : {}),
    ...(status ? { status } : {}),
    ...(dateFilter ? { date: dateFilter } : {}),
    sort: sortOrder,
  })

  const loadEnquiries = useCallback(
    async (filters: EnquiryFilters, signal?: AbortSignal) => {
      setIsLoading(true)
      setError(undefined)
      try {
        const result = await getAdminEnquiries(filters, signal)
        setEnquiries(result.enquiries)
        setTotal(result.total)
      } catch (requestError) {
        if (!signal?.aborted) setError(getErrorMessage(requestError))
      } finally {
        if (!signal?.aborted) setIsLoading(false)
      }
    },
    [],
  )

  useEffect(() => {
    const controller = new AbortController()
    void Promise.all([
      getAdminEnquiryStatistics(controller.signal),
      getAdminEnquiries({ sort: 'newest' }, controller.signal),
    ])
      .then(([nextStatistics, result]) => {
        if (controller.signal.aborted) return
        setStatistics(nextStatistics)
        setEnquiries(result.enquiries)
        setTotal(result.total)
        setError(undefined)
      })
      .catch((requestError: unknown) => {
        if (!controller.signal.aborted) setError(getErrorMessage(requestError))
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false)
      })
    return () => controller.abort()
  }, [])

  const clearFilters = () => {
    setNameQuery('')
    setEmailQuery('')
    setSubjectQuery('')
    setEnquiryType('')
    setStatus('')
    setDateFilter('')
    setSortOrder('newest')
    void loadEnquiries({ sort: 'newest' })
  }

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    void loadEnquiries(currentFilters())
  }

  const openEnquiry = async (enquiry: AdminEnquiryRecord) => {
    setSelectedEnquiry(enquiry)
    setDetailsError(undefined)
    try {
      setSelectedEnquiry(await getAdminEnquiry(enquiry.id))
    } catch (requestError) {
      setDetailsError(getErrorMessage(requestError))
    }
  }

  const handleSave = async (input: {
    status: AdminEnquiryStatus
    internalNotes: string
    responseNotes: string
  }) => {
    if (!selectedEnquiry) return
    setIsSaving(true)
    setDetailsError(undefined)
    try {
      const updated = await updateAdminEnquiry(selectedEnquiry.id, input)
      setSelectedEnquiry(updated)
      setEnquiries((current) =>
        current.map((item) => (item.id === updated.id ? updated : item)),
      )
      const [nextStatistics] = await Promise.all([
        getAdminEnquiryStatistics(),
        loadEnquiries(currentFilters()),
      ])
      setStatistics(nextStatistics)
    } catch (requestError) {
      setDetailsError(getErrorMessage(requestError))
    } finally {
      setIsSaving(false)
    }
  }

  const statCards = [
    { label: 'Total Enquiries', value: statistics.totalEnquiries, icon: Mail },
    { label: 'New Enquiries', value: statistics.newEnquiries, icon: Inbox },
    { label: 'In Progress', value: statistics.inProgress, icon: Clock },
    { label: 'Resolved', value: statistics.resolved, icon: CheckCircle2 },
  ] as const

  const inputClass =
    'h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-dark placeholder:text-text-secondary focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/20'

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <Card hoverable={false}>
        <h1 className="text-2xl font-bold text-primary">Manage Contact Enquiries</h1>
        <p className="mt-1 text-sm text-text-secondary">
          Review, organize and respond to enquiries submitted through the ADNV
          Enterprises website.
        </p>
        <p className="mt-3 text-xs font-medium text-text-secondary">
          Enquiries are stored securely. Response notes are internal records and do
          not send an email automatically.
        </p>
      </Card>

      {error && (
        <Card hoverable={false}>
          <p role="alert" className="text-sm text-error">
            Contact enquiries could not be loaded: {error}
          </p>
        </Card>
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
              <p className="mt-1 text-base font-bold text-primary">{value}</p>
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
                value={nameQuery}
                onChange={(event) => setNameQuery(event.target.value)}
                placeholder="Search by Name"
                aria-label="Search by Name"
                className={`${inputClass} pl-9`}
              />
            </div>
            <input
              value={emailQuery}
              onChange={(event) => setEmailQuery(event.target.value)}
              placeholder="Search by Email"
              aria-label="Search by Email"
              className={inputClass}
            />
            <input
              value={subjectQuery}
              onChange={(event) => setSubjectQuery(event.target.value)}
              placeholder="Search by Subject"
              aria-label="Search by Subject"
              className={inputClass}
            />
            <select
              value={enquiryType}
              onChange={(event) => setEnquiryType(event.target.value)}
              aria-label="Filter by Enquiry Type"
              className={inputClass}
            >
              <option value="">All Enquiry Types</option>
              {ENQUIRY_TYPES.map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
            <select
              value={status}
              onChange={(event) =>
                setStatus(
                  STATUS_OPTIONS.find((option) => option === event.target.value) ?? '',
                )
              }
              aria-label="Filter by Enquiry Status"
              className={inputClass}
            >
              <option value="">All Statuses</option>
              {STATUS_OPTIONS.map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
            <input
              type="date"
              value={dateFilter}
              onChange={(event) => setDateFilter(event.target.value)}
              aria-label="Filter by Date"
              className={inputClass}
            />
            <select
              value={sortOrder}
              onChange={(event) =>
                setSortOrder(event.target.value === 'oldest' ? 'oldest' : 'newest')
              }
              aria-label="Sort enquiries"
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

      {isLoading ? (
        <Card hoverable={false} className="py-14 text-center text-sm text-text-secondary">
          Loading contact enquiries...
        </Card>
      ) : enquiries.length > 0 ? (
        <Card hoverable={false} className="overflow-x-auto p-0">
          <table className="w-full min-w-[920px] text-left text-sm">
            <thead className="border-b border-border bg-background/70 text-xs font-semibold uppercase tracking-wider text-text-secondary">
              <tr>
                <th className="px-4 py-3.5">Enquiry ID</th>
                <th className="px-4 py-3.5">Name</th>
                <th className="px-4 py-3.5">Email</th>
                <th className="px-4 py-3.5">Mobile Number</th>
                <th className="px-4 py-3.5">Enquiry Type</th>
                <th className="px-4 py-3.5">Subject</th>
                <th className="px-4 py-3.5">Submission Date</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {enquiries.map((enquiry) => (
                <tr key={enquiry.id}>
                  <td className="px-4 py-3.5 text-xs text-text-secondary">{enquiry.id}</td>
                  <td className="px-4 py-3.5 font-semibold text-primary">{enquiry.fullName}</td>
                  <td className="px-4 py-3.5">{enquiry.email}</td>
                  <td className="px-4 py-3.5">{enquiry.mobile}</td>
                  <td className="px-4 py-3.5">{enquiry.enquiryType}</td>
                  <td className="px-4 py-3.5">{enquiry.subject}</td>
                  <td className="px-4 py-3.5">
                    {new Date(enquiry.submissionDate).toLocaleDateString('en-IN')}
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge variant="neutral">{enquiry.status}</Badge>
                  </td>
                  <td className="px-4 py-3.5">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => void openEnquiry(enquiry)}
                    >
                      View Enquiry
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="px-4 py-3 text-xs text-text-secondary">
            Showing {enquiries.length} of {total} enquiries
          </p>
        </Card>
      ) : (
        <Card hoverable={false} className="py-14 text-center">
          <Mail className="mx-auto h-12 w-12 text-text-secondary" aria-hidden="true" />
          <h2 className="mt-4 text-xl font-bold text-primary">
            No Contact Enquiries Available
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-text-secondary">
            {total === 0
              ? 'Website enquiries will appear here after someone submits the contact form.'
              : 'No enquiries match the selected filters.'}
          </p>
        </Card>
      )}

      <Card hoverable={false}>
        <h2 className="text-base font-bold text-primary">Enquiry Workflow (Preview)</h2>
        <p className="mt-1 text-xs text-text-secondary">
          These are suggested stages, not an audit history of a particular enquiry.
        </p>
        <ol className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-5">
          {WORKFLOW_STEPS.map((step, index) => (
            <li
              key={step}
              className="flex items-center gap-3 rounded-lg border border-border bg-background/60 p-3 sm:flex-col sm:text-center"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                {index + 1}
              </span>
              <span className="text-xs font-medium text-text-dark">{step}</span>
            </li>
          ))}
        </ol>
      </Card>

      <EnquiryDetailsModal
        enquiry={selectedEnquiry}
        onClose={() => {
          setSelectedEnquiry(null)
          setDetailsError(undefined)
        }}
        onSave={handleSave}
        isSaving={isSaving}
        error={detailsError}
      />
    </div>
  )
}
