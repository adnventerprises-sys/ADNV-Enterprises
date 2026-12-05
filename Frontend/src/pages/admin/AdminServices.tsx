import { useEffect, useState } from 'react'
import {
  CheckCircle2,
  Eye,
  Layers,
  Pencil,
  PlusCircle,
  Search,
  Trash2,
  XCircle,
} from 'lucide-react'
import {
  ServiceFormModal,
  type AdminServiceFormInput,
  type AdminServiceItem,
} from '../../components/admin/ServiceFormModal'
import { Badge, Button, Card } from '../../components/ui'
import { toServiceCard } from '../../utils/publicCatalog'
import {
  createAdminService,
  deleteAdminService,
  getAdminServiceStatistics,
  getAdminServices,
  updateAdminService,
  updateAdminServiceStatus,
  type AdminServiceStatistics,
} from '../../services/adminServices'

const EMPTY_STATISTICS: AdminServiceStatistics = {
  totalServices: 0,
  activeServices: 0,
  inactiveServices: 0,
  displayedServices: 0,
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'The request could not be completed.'
}

export function AdminServices() {
  const [services, setServices] = useState<AdminServiceItem[]>([])
  const [statistics, setStatistics] = useState(EMPTY_STATISTICS)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<'' | 'Active' | 'Inactive'>('')
  const [sortByName, setSortByName] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<AdminServiceItem | null>(null)
  const [feedback, setFeedback] = useState<string | undefined>(undefined)
  const [loadError, setLoadError] = useState<string>()
  const [isLoading, setIsLoading] = useState(true)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    const timer = window.setTimeout(() => {
      setIsLoading(true)
      setLoadError(undefined)

      const query = {
        search: searchQuery.trim() || undefined,
        status: statusFilter || undefined,
        sortBy: sortByName ? 'name' as const : 'displayOrder' as const,
      }

      void Promise.all([
        getAdminServices(query, controller.signal),
        getAdminServiceStatistics(controller.signal),
      ])
        .then(([items, nextStatistics]) => {
          if (controller.signal.aborted) return
          setServices(items)
          setStatistics(nextStatistics)
        })
        .catch((error: unknown) => {
          if (controller.signal.aborted) return
          setLoadError(getErrorMessage(error))
        })
        .finally(() => {
          if (!controller.signal.aborted) setIsLoading(false)
        })
    }, searchQuery.trim() ? 250 : 0)

    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [refreshKey, searchQuery, sortByName, statusFilter])

  const handleSave = async (item: AdminServiceFormInput) => {
    const { id, ...input } = item
    const savedService = id
      ? await updateAdminService(id, input)
      : await createAdminService(input)

    setFeedback(`Service "${savedService.name}" saved.`)
    setRefreshKey((current) => current + 1)
    setModalOpen(false)
    setEditingItem(null)
  }

  const toggleStatus = async (item: AdminServiceItem) => {
    try {
      const nextStatus = item.status === 'Active' ? 'Inactive' : 'Active'
      await updateAdminServiceStatus(item.id, nextStatus)
      setFeedback(`Service "${item.name}" is now ${nextStatus.toLowerCase()}.`)
      setRefreshKey((current) => current + 1)
    } catch (error) {
      setFeedback(getErrorMessage(error))
    }
  }

  const handleDelete = async (item: AdminServiceItem) => {
    if (!window.confirm(`Delete "${item.name}"? This cannot be undone.`)) return

    try {
      await deleteAdminService(item.id)
      setFeedback(`Service "${item.name}" deleted.`)
      setRefreshKey((current) => current + 1)
    } catch (error) {
      setFeedback(getErrorMessage(error))
    }
  }

  const statCards = [
    { label: 'Total Services', value: statistics.totalServices, icon: Layers },
    { label: 'Active Services', value: statistics.activeServices, icon: CheckCircle2 },
    { label: 'Inactive Services', value: statistics.inactiveServices, icon: XCircle },
    { label: 'Displayed Services', value: statistics.displayedServices, icon: Eye },
  ] as const

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header */}
      <Card hoverable={false}>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-primary">
              Manage Recruitment Services
            </h1>
            <p className="mt-1 text-sm text-text-secondary">
              Manage the recruitment and staffing services offered by ADNV
              Enterprises.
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
            <span>Add New Service</span>
          </Button>
        </div>
      </Card>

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
              <p className="mt-1 text-xl font-bold text-primary">{value}</p>
            </div>
          </Card>
        ))}
      </div>

      {feedback && (
        <div role="status" className="rounded-lg border border-secondary/30 bg-secondary/5 p-3 text-sm text-primary">
          {feedback}
        </div>
      )}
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
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:max-w-xs">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by Service Name"
              aria-label="Search by Service Name"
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
      </Card>

      {/* Services Table */}
      <Card hoverable={false} className="overflow-x-auto p-0">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead className="border-b border-border bg-background/70 text-xs font-semibold uppercase tracking-wider text-text-secondary">
            <tr>
              <th className="px-4 py-3.5">Order</th>
              <th className="px-4 py-3.5">Service Name</th>
              <th className="px-4 py-3.5">Description</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {isLoading ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-text-secondary">
                  Loading services...
                </td>
              </tr>
            ) : services.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-text-secondary">
                  No services found.
                </td>
              </tr>
            ) : services.map((srv) => (
              <tr key={srv.id}>
                <td className="px-4 py-3.5 text-text-secondary">
                  {srv.displayOrder}
                </td>
                <td className="px-4 py-3.5 font-semibold text-primary">
                  <div className="flex items-center gap-3">
                    <img
                      src={toServiceCard(srv).image}
                      alt={srv.name}
                      className="h-10 w-16 shrink-0 rounded-md border border-border object-cover"
                    />
                    <span>{srv.name}</span>
                  </div>
                </td>
                <td className="max-w-md px-4 py-3.5 text-text-secondary">
                  {srv.shortDescription}
                </td>
                <td className="px-4 py-3.5">
                  <Badge
                    variant={srv.status === 'Active' ? 'success' : 'neutral'}
                  >
                    {srv.status}
                  </Badge>
                </td>
                <td className="px-4 py-3.5">
                  <div className="flex flex-wrap gap-1.5">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setEditingItem(srv)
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
                      onClick={() => void toggleStatus(srv)}
                    >
                      {srv.status === 'Active' ? 'Deactivate' : 'Activate'}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => void handleDelete(srv)}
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

      <ServiceFormModal
        isOpen={modalOpen}
        editingItem={editingItem}
        existingItems={services}
        nextDisplayOrder={statistics.totalServices + 1}
        onClose={() => {
          setModalOpen(false)
          setEditingItem(null)
        }}
        onSave={handleSave}
      />
    </div>
  )
}
