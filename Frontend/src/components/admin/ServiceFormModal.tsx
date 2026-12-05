import { useEffect, useState, type FormEvent } from 'react'
import { X } from 'lucide-react'
import { getDefaultServiceImage } from '../../utils/publicCatalog'
import { Button, Card } from '../ui'
import { CatalogImageField } from './CatalogImageField'

export interface AdminServiceItem {
  id: string
  name: string
  slug: string
  shortDescription: string
  fullDescription: string
  iconName: string
  imageUrl: string | null
  displayOrder: number
  status: 'Active' | 'Inactive'
}

export type AdminServiceFormInput = Omit<AdminServiceItem, 'id'> & {
  id?: string
}

export interface ServiceFormModalProps {
  isOpen: boolean
  editingItem: AdminServiceItem | null
  existingItems: AdminServiceItem[]
  nextDisplayOrder: number
  onClose: () => void
  onSave: (item: AdminServiceFormInput) => Promise<void>
}

const ICON_OPTIONS = [
  'Users',
  'UserCheck',
  'Wallet',
  'Building2',
  'GraduationCap',
  'Factory',
] as const

export function ServiceFormModal({
  isOpen,
  editingItem,
  existingItems,
  nextDisplayOrder,
  onClose,
  onSave,
}: ServiceFormModalProps) {
  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [shortDescription, setShortDescription] = useState('')
  const [fullDescription, setFullDescription] = useState('')
  const [iconName, setIconName] = useState<string>('Users')
  const [imageUrl, setImageUrl] = useState<string | null>(null)
  const [displayOrder, setDisplayOrder] = useState('1')
  const [status, setStatus] = useState<'Active' | 'Inactive'>('Active')
  const [error, setError] = useState<string | undefined>(undefined)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    if (editingItem) {
      setName(editingItem.name)
      setSlug(editingItem.slug)
      setShortDescription(editingItem.shortDescription)
      setFullDescription(editingItem.fullDescription)
      setIconName(editingItem.iconName)
      setImageUrl(editingItem.imageUrl ?? null)
      setDisplayOrder(String(editingItem.displayOrder))
      setStatus(editingItem.status)
    } else {
      setName('')
      setSlug('')
      setShortDescription('')
      setFullDescription('')
      setIconName('Users')
      setImageUrl(null)
      setDisplayOrder(String(nextDisplayOrder))
      setStatus('Active')
    }
    setError(undefined)
  }, [editingItem, isOpen, nextDisplayOrder])

  if (!isOpen) return null

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const trimmedName = name.trim()
    const trimmedSlug = slug.trim().toLowerCase()
    const trimmedShort = shortDescription.trim()

    if (!trimmedName || !trimmedSlug || !trimmedShort) {
      setError('Service Name, Slug, and Short Description are required.')
      return
    }

    const duplicateName = existingItems.some(
      (item) =>
        item.name.toLowerCase() === trimmedName.toLowerCase() &&
        item.id !== editingItem?.id
    )
    if (duplicateName) {
      setError('A service with this name already exists.')
      return
    }

    const duplicateSlug = existingItems.some(
      (item) =>
        item.slug.toLowerCase() === trimmedSlug && item.id !== editingItem?.id
    )
    if (duplicateSlug) {
      setError('A service with this slug already exists.')
      return
    }

    setIsSaving(true)
    try {
      await onSave({
        ...(editingItem ? { id: editingItem.id } : {}),
        name: trimmedName,
        slug: trimmedSlug,
        shortDescription: trimmedShort,
        fullDescription: fullDescription.trim() || trimmedShort,
        iconName,
        imageUrl: imageUrl?.trim() || null,
        displayOrder: Math.max(1, Number(displayOrder) || 1),
        status,
      })
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : 'Unable to save this service. Please try again.',
      )
    } finally {
      setIsSaving(false)
    }
  }

  const inputClass =
    'mt-1.5 h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-dark focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/20'
  const labelClass = 'block text-xs font-semibold uppercase tracking-wider text-text-secondary'

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="srv-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <Card
        hoverable={false}
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto"
      >
        <div className="flex items-center justify-between border-b border-border pb-3">
          <h2 id="srv-modal-title" className="text-xl font-bold text-primary">
            {editingItem ? 'Edit Service' : 'Add New Service'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1 text-text-secondary hover:bg-background"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4" aria-busy={isSaving}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="srvName" className={labelClass}>
                Service Name *
              </label>
              <input
                id="srvName"
                type="text"
                maxLength={80}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="srvSlug" className={labelClass}>
                Service Slug *
              </label>
              <input
                id="srvSlug"
                type="text"
                maxLength={80}
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="e.g. permanent-recruitment"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="srvIcon" className={labelClass}>
                Service Icon
              </label>
              <select
                id="srvIcon"
                value={iconName}
                onChange={(e) => setIconName(e.target.value)}
                className={inputClass}
              >
                {ICON_OPTIONS.map((icon) => (
                  <option key={icon} value={icon}>
                    {icon}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="srvOrder" className={labelClass}>
                Display Order
              </label>
              <input
                id="srvOrder"
                type="number"
                min={1}
                value={displayOrder}
                onChange={(e) => setDisplayOrder(e.target.value)}
                className={inputClass}
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="srvStatus" className={labelClass}>
                Status
              </label>
              <select
                id="srvStatus"
                value={status}
                onChange={(e) =>
                  setStatus(e.target.value as 'Active' | 'Inactive')
                }
                className={inputClass}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          <CatalogImageField
            id="srvImage"
            label="Service Picture"
            value={imageUrl}
            fallbackImage={getDefaultServiceImage({ slug, name, iconName })}
            onChange={setImageUrl}
          />

          <div>
            <label htmlFor="srvShortDesc" className={labelClass}>
              Short Description *
            </label>
            <textarea
              id="srvShortDesc"
              rows={2}
              maxLength={250}
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-border bg-surface p-3 text-sm text-text-dark"
            />
          </div>

          <div>
            <label htmlFor="srvFullDesc" className={labelClass}>
              Full Description
            </label>
            <textarea
              id="srvFullDesc"
              rows={3}
              maxLength={600}
              value={fullDescription}
              onChange={(e) => setFullDescription(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-border bg-surface p-3 text-sm text-text-dark"
            />
          </div>

          {error && <p className="text-xs text-error">{error}</p>}

          <div className="flex justify-end gap-3 border-t border-border pt-4">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
              disabled={isSaving}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" disabled={isSaving}>
              {isSaving
                ? 'Saving...'
                : editingItem
                  ? 'Save Changes'
                  : 'Save Service'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
