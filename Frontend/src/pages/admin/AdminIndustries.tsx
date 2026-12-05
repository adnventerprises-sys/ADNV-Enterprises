import { useEffect, useRef, useState } from 'react'
import {
  Briefcase,
  CheckCircle2,
  Factory,
  Pencil,
  PlusCircle,
  Search,
  Trash2,
  XCircle,
} from 'lucide-react'
import {
  IndustryFormModal,
  type AdminIndustryFormInput,
  type AdminIndustryItem,
} from '../../components/admin/IndustryFormModal'
import { Badge, Button, Card } from '../../components/ui'
import { ApiError } from '../../services/api'
import { toIndustryCard } from '../../utils/publicCatalog'
import {
  createIndustry,
  deleteIndustry,
  getIndustries,
  getIndustryStatistics,
  updateIndustry,
  updateIndustryStatus,
  type IndustryStatistics,
} from '../../services/industries'

const EMPTY_STATISTICS: IndustryStatistics = {
  totalIndustries: 0,
  activeIndustries: 0,
  inactiveIndustries: 0,
  industriesWithJobCategories: 0,
}

const REFERENCE_SOURCE_LABELS: Record<string, string> = {
  jobs: 'job posting(s)',
  employerProfiles: 'employer profile(s)',
  employerRequirements: 'hiring requirement(s)',
  publicHiringRequests: 'public hiring request(s)',
}

interface IndustryActionError {
  message: string
  details?: string
  industry?: AdminIndustryItem
  canDeactivate?: boolean
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'The request could not be completed.'
}

function formatReferenceDetails(details: unknown): string | undefined {
  if (!Array.isArray(details) || details.length === 0) return undefined

  const parts = details
    .filter(
      (entry): entry is { source: string; label: string; count: number } =>
        typeof entry === 'object' &&
        entry !== null &&
        'source' in entry &&
        'count' in entry &&
        typeof entry.source === 'string' &&
        typeof entry.count === 'number',
    )
    .map((entry) => {
      const sourceLabel = REFERENCE_SOURCE_LABELS[entry.source] ?? entry.source
      return `${entry.count} ${sourceLabel}`
    })

  return parts.length > 0 ? `Referenced by: ${parts.join(', ')}.` : undefined
}

export function AdminIndustries() {
  const [industries, setIndustries] = useState<AdminIndustryItem[]>([])
  const [statistics, setStatistics] = useState(EMPTY_STATISTICS)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<'' | 'Active' | 'Inactive'>('')
  const [sortByName, setSortByName] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<AdminIndustryItem | null>(null)
  const [feedback, setFeedback] = useState<string | undefined>(undefined)
  const [actionError, setActionError] = useState<IndustryActionError | undefined>(undefined)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [loadError, setLoadError] = useState<string>()
  const [isLoading, setIsLoading] = useState(true)
  const [refreshKey, setRefreshKey] = useState(0)
  const previousSearchRef = useRef(searchQuery)
  const actionErrorRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (actionError) {
      actionErrorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    }
  }, [actionError])

  useEffect(() => {
    const controller = new AbortController()
    const searchChanged = previousSearchRef.current !== searchQuery
    previousSearchRef.current = searchQuery
    const delayMs = searchChanged && searchQuery.trim() ? 250 : 0

    const timer = window.setTimeout(() => {
      setIsLoading(true)
      setLoadError(undefined)

      const query = {
        search: searchQuery.trim() || undefined,
        status: statusFilter || undefined,
        sortBy: sortByName ? 'name' as const : 'displayOrder' as const,
      }

      void Promise.all([
        getIndustries(query, controller.signal),
        getIndustryStatistics(controller.signal),
      ])
        .then(([items, nextStatistics]) => {
          if (controller.signal.aborted) return
          setIndustries(items)
          setStatistics(nextStatistics)
        })
        .catch((error: unknown) => {
          if (controller.signal.aborted) return
          setLoadError(getErrorMessage(error))
        })
        .finally(() => {
          if (!controller.signal.aborted) setIsLoading(false)
        })
    }, delayMs)

    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [refreshKey, searchQuery, sortByName, statusFilter])

  const handleSave = async (item: AdminIndustryFormInput) => {
    const { id, ...input } = item
    const savedIndustry = id
      ? await updateIndustry(id, input)
      : await createIndustry(input)

    setActionError(undefined)
    setFeedback(`Industry "${savedIndustry.name}" saved.`)
    setRefreshKey((current) => current + 1)
    setModalOpen(false)
    setEditingItem(null)
  }

  const toggleStatus = async (item: AdminIndustryItem) => {
    setActionError(undefined)
    setFeedback(undefined)
    try {
      const nextStatus = item.status === 'Active' ? 'Inactive' : 'Active'
      await updateIndustryStatus(item.id, nextStatus)
      setFeedback(`Industry "${item.name}" is now ${nextStatus.toLowerCase()}.`)
      setRefreshKey((current) => current + 1)
    } catch (error) {
      setActionError({ message: getErrorMessage(error) })
    }
  }

  const handleDelete = async (item: AdminIndustryItem) => {
    setActionError(undefined)
    setFeedback(undefined)

    if (statistics.totalIndustries <= 1) {
      setActionError({
        message:
          item.status === 'Active'
            ? 'The last remaining industry cannot be deleted. You can deactivate it instead.'
            : 'The last remaining industry cannot be deleted, and it is already inactive.',
        industry: item,
        canDeactivate: item.status === 'Active',
      })
      return
    }
    if (!window.confirm(`Delete "${item.name}"? This cannot be undone.`)) return

    setDeletingId(item.id)
    try {
      await deleteIndustry(item.id)
      setFeedback(`Industry "${item.name}" deleted.`)
      setRefreshKey((current) => current + 1)
    } catch (error) {
      if (
        error instanceof ApiError &&
        (error.code === 'INDUSTRY_IN_USE' || error.code === 'LAST_INDUSTRY')
      ) {
        setActionError({
          message: error.message,
          details: formatReferenceDetails(error.details),
          industry: item,
          canDeactivate: item.status === 'Active',
        })
      } else {
        setActionError({ message: getErrorMessage(error) })
      }
    } finally {
      setDeletingId(null)
    }
  }

  const statCards = [
    { label: 'Total Industries', value: statistics.totalIndustries, icon: Factory },
    { label: 'Active Industries', value: statistics.activeIndustries, icon: CheckCircle2 },
    { label: 'Inactive Industries', value: statistics.inactiveIndustries, icon: XCircle },
    {
      label: 'Industries with Job Categories',
      value: statistics.industriesWithJobCategories,
      icon: Briefcase,
    },
  ] as const

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header */}
      <Card hoverable={false}>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-primary">Manage Industries</h1>
            <p className="mt-1 text-sm text-text-secondary">
              Manage industry categories and organize recruitment opportunities across
              different sectors.
            </p>
          </div>
          <Button
            type="button"
            variant="primary"
            size="md"
            disabled={isLoading || Boolean(loadError)}
            onClick={() => {
              setEditingItem(null)
              setModalOpen(true)
            }}
          >
            <PlusCircle className="h-4 w-4" aria-hidden="true" />
            <span>Add New Industry</span>
          </Button>
        </div>
      </Card>

      {/* Summary Cards */}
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
              <p className="mt-1 text-xl font-bold text-primary">{value}</p>
            </div>
          </Card>
        ))}
      </div>

      {loadError && (
        <div role="alert" className="flex items-center justify-between gap-3 rounded-lg border border-error/30 bg-error/5 p-3 text-sm text-error">
          <span>{loadError}</span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setRefreshKey((current) => current + 1)}
          >
            Retry
          </Button>
        </div>
      )}

      {/* Search & Filters */}
      <Card hoverable={false}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 flex-wrap gap-3">
            <div className="relative flex-1 sm:max-w-xs">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by Industry Name"
                aria-label="Search by Industry Name"
                className="h-10 w-full rounded-lg border border-border bg-surface pl-9 pr-3 text-sm text-text-dark"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as '' | 'Active' | 'Inactive')
              }
              aria-label="Filter by Status"
              className="h-10 rounded-lg border border-border bg-surface px-3 text-sm text-text-dark"
            >
              <option value="">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>

            <Button
              type="button"
              variant={sortByName ? 'secondary' : 'outline'}
              size="sm"
              onClick={() => setSortByName((prev) => !prev)}
            >
              Sort by Name
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setSearchQuery('')
                setStatusFilter('')
                setSortByName(false)
              }}
            >
              Clear Filters
            </Button>
          </div>
        </div>
      </Card>

      {feedback && (
        <div role="status" className="rounded-lg border border-secondary/30 bg-secondary/5 p-3 text-sm text-primary">
          {feedback}
        </div>
      )}
      {actionError && (
        <div
          ref={actionErrorRef}
          role="alert"
          className="flex flex-col justify-between gap-3 rounded-lg border border-error/30 bg-error/5 p-3 text-sm text-error sm:flex-row sm:items-center"
        >
          <div className="space-y-1">
            <p className="font-medium">{actionError.message}</p>
            {actionError.details && <p className="text-xs">{actionError.details}</p>}
          </div>
          {actionError.canDeactivate && actionError.industry && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void toggleStatus(actionError.industry!)}
            >
              Deactivate Instead
            </Button>
          )}
        </div>
      )}

      {/* Industry Table */}
      <Card hoverable={false} className="overflow-x-auto p-0">
        <table className="w-full min-w-[860px] text-left text-sm">
          <thead className="border-b border-border bg-background/70 text-xs font-semibold uppercase tracking-wider text-text-secondary">
            <tr>
              <th className="px-4 py-3.5">Order</th>
              <th className="px-4 py-3.5">Industry Name</th>
              <th className="px-4 py-3.5">Description</th>
              <th className="px-4 py-3.5">Example Roles</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {isLoading ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-text-secondary">
                  Loading industries...
                </td>
              </tr>
            ) : industries.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-text-secondary">
                  No industries found.
                </td>
              </tr>
            ) : industries.map((ind) => (
              <tr key={ind.id}>
                <td className="px-4 py-3.5 text-text-secondary">
                  {ind.displayOrder}
                </td>
                <td className="px-4 py-3.5 font-semibold text-primary">
                  <div className="flex items-center gap-3">
                    <img
                      src={toIndustryCard(ind).image}
                      alt={ind.name}
                      className="h-10 w-16 shrink-0 rounded-md border border-border object-cover"
                    />
                    <span>{ind.name}</span>
                  </div>
                </td>
                <td className="max-w-xs px-4 py-3.5 text-text-secondary">
                  {ind.description}
                </td>
                <td className="px-4 py-3.5 text-xs text-text-dark">
                  {ind.exampleRoles.join(', ')}
                </td>
                <td className="px-4 py-3.5">
                  <Badge
                    variant={ind.status === 'Active' ? 'success' : 'neutral'}
                  >
                    {ind.status}
                  </Badge>
                </td>
                <td className="px-4 py-3.5">
                  <div className="flex flex-wrap gap-1.5">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setEditingItem(ind)
                        setModalOpen(true)
                      }}
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Edit</span>
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => void toggleStatus(ind)}
                    >
                      {ind.status === 'Active' ? 'Deactivate' : 'Activate'}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={deletingId === ind.id}
                      aria-label={`Delete ${ind.name}`}
                      onClick={() => void handleDelete(ind)}
                    >
                      <Trash2 className="h-3.5 w-3.5 text-error" aria-hidden="true" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <IndustryFormModal
        isOpen={modalOpen}
        editingItem={editingItem}
        existingItems={industries}
        nextDisplayOrder={statistics.totalIndustries + 1}
        onClose={() => {
          setModalOpen(false)
          setEditingItem(null)
        }}
        onSave={handleSave}
      />
    </div>
  )
}
