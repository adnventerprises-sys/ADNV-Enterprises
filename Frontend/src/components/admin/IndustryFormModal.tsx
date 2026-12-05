import { useEffect, useState, type FormEvent } from 'react'
import { X } from 'lucide-react'
import { getDefaultIndustryImage } from '../../utils/publicCatalog'
import { Button, Card } from '../ui'
import { CatalogImageField } from './CatalogImageField'

export interface AdminIndustryItem {
  id: string
  name: string
  slug: string
  description: string
  iconName: string
  imageUrl: string | null
  exampleRoles: string[]
  displayOrder: number
  status: 'Active' | 'Inactive'
}

export type AdminIndustryFormInput = Omit<AdminIndustryItem, 'id'> & {
  id?: string
}

export interface IndustryFormModalProps {
  isOpen: boolean
  editingItem: AdminIndustryItem | null
  existingItems: AdminIndustryItem[]
  nextDisplayOrder: number
  onClose: () => void
  onSave: (item: AdminIndustryFormInput) => Promise<void>
}

const ICON_OPTIONS = [
  'Factory',
  'FlaskConical',
  'Pill',
  'Headphones',
  'Briefcase',
  'Building2',
] as const

export function IndustryFormModal({
  isOpen,
  editingItem,
  existingItems,
  nextDisplayOrder,
  onClose,
  onSave,
}: IndustryFormModalProps) {
  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [description, setDescription] = useState('')
  const [iconName, setIconName] = useState<string>('Factory')
  const [imageUrl, setImageUrl] = useState<string | null>(null)
  const [rolesText, setRolesText] = useState('')
  const [displayOrder, setDisplayOrder] = useState('1')
  const [status, setStatus] = useState<'Active' | 'Inactive'>('Active')
  const [error, setError] = useState<string | undefined>(undefined)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    if (editingItem) {
      setName(editingItem.name)
      setSlug(editingItem.slug)
      setDescription(editingItem.description)
      setIconName(editingItem.iconName)
      setImageUrl(editingItem.imageUrl ?? null)
      setRolesText(editingItem.exampleRoles.join(', '))
      setDisplayOrder(String(editingItem.displayOrder))
      setStatus(editingItem.status)
    } else {
      setName('')
      setSlug('')
      setDescription('')
      setIconName('Factory')
      setImageUrl(null)
      setRolesText('')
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
    const trimmedDesc = description.trim()
    const roles = rolesText
      .split(',')
      .map((r) => r.trim())
      .filter(Boolean)

    if (!trimmedName || !trimmedSlug || !trimmedDesc) {
      setError('Industry Name, Slug, and Description are required.')
      return
    }

    const duplicateName = existingItems.some(
      (item) =>
        item.name.toLowerCase() === trimmedName.toLowerCase() &&
        item.id !== editingItem?.id
    )
    if (duplicateName) {
      setError('An industry with this name already exists.')
      return
    }

    const duplicateSlug = existingItems.some(
      (item) =>
        item.slug.toLowerCase() === trimmedSlug && item.id !== editingItem?.id
    )
    if (duplicateSlug) {
      setError('An industry with this slug already exists.')
      return
    }

    setIsSaving(true)
    try {
      await onSave({
        ...(editingItem ? { id: editingItem.id } : {}),
        name: trimmedName,
        slug: trimmedSlug,
        description: trimmedDesc,
        iconName,
        imageUrl: imageUrl?.trim() || null,
        exampleRoles: roles,
        displayOrder: Math.max(1, Number(displayOrder) || 1),
        status,
      })
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : 'Unable to save this industry. Please try again.',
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
      aria-labelledby="ind-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <Card
        hoverable={false}
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto"
      >
        <div className="flex items-center justify-between border-b border-border pb-3">
          <h2 id="ind-modal-title" className="text-xl font-bold text-primary">
            {editingItem ? 'Edit Industry' : 'Add New Industry'}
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
              <label htmlFor="indName" className={labelClass}>
                Industry Name *
              </label>
              <input
                id="indName"
                type="text"
                maxLength={80}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="indSlug" className={labelClass}>
                Industry Slug *
              </label>
              <input
                id="indSlug"
                type="text"
                maxLength={80}
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="e.g. pharmaceutical"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="indIcon" className={labelClass}>
                Industry Icon
              </label>
              <select
                id="indIcon"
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
              <label htmlFor="indOrder" className={labelClass}>
                Display Order
              </label>
              <input
                id="indOrder"
                type="number"
                min={1}
                value={displayOrder}
                onChange={(e) => setDisplayOrder(e.target.value)}
                className={inputClass}
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="indStatus" className={labelClass}>
                Status
              </label>
              <select
                id="indStatus"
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
            id="indImage"
            label="Industry Picture"
            value={imageUrl}
            fallbackImage={getDefaultIndustryImage({ slug, name, iconName })}
            onChange={setImageUrl}
          />

          <div>
            <label htmlFor="indDesc" className={labelClass}>
              Industry Description *
            </label>
            <textarea
              id="indDesc"
              rows={3}
              maxLength={300}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-border bg-surface p-3 text-sm text-text-dark"
            />
          </div>

          <div>
            <label htmlFor="indRoles" className={labelClass}>
              Example Job Roles (comma-separated)
            </label>
            <input
              id="indRoles"
              type="text"
              maxLength={250}
              value={rolesText}
              onChange={(e) => setRolesText(e.target.value)}
              placeholder="e.g. Production Operator, Packing Operator"
              className={inputClass}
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
                  : 'Add Industry'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
