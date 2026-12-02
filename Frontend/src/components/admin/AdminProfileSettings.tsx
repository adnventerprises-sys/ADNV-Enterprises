import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { CheckCircle2, Trash2, Upload, User } from 'lucide-react'
import {
  getAdminProfilePhoto,
  type AdminProfileInput,
  type AdminProfileSettings as AdminProfileData,
} from '../../services/adminSettings'
import { Button, Card } from '../ui'

const MAX_PHOTO_BYTES = 2 * 1024 * 1024
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp']

interface AdminProfileSettingsProps {
  profile: AdminProfileData
  onSave: (input: AdminProfileInput) => Promise<AdminProfileData>
  onUploadPhoto: (file: File) => Promise<void>
  onDeletePhoto: () => Promise<void>
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'The profile could not be saved.'
}

export function AdminProfileSettings({
  profile,
  onSave,
  onUploadPhoto,
  onDeletePhoto,
}: AdminProfileSettingsProps) {
  const [form, setForm] = useState<AdminProfileInput>({
    fullName: profile.fullName,
    mobile: profile.mobile,
    designation: profile.designation,
    department: profile.department,
  })
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)
  const [photoName, setPhotoName] = useState<string | null>(null)
  const [error, setError] = useState<string | undefined>(undefined)
  const [message, setMessage] = useState<string | undefined>(undefined)
  const [isSaving, setIsSaving] = useState(false)
  const [isPhotoSaving, setIsPhotoSaving] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setForm({
      fullName: profile.fullName,
      mobile: profile.mobile,
      designation: profile.designation,
      department: profile.department,
    })
  }, [profile])

  useEffect(() => {
    if (!profile.photoAvailable) {
      setPhotoPreview(null)
      setPhotoName(null)
      return
    }

    let cancelled = false
    let objectUrl: string | undefined
    setPhotoName(profile.photoFileName)
    getAdminProfilePhoto()
      .then((photo) => {
        objectUrl = URL.createObjectURL(photo)
        if (cancelled) {
          URL.revokeObjectURL(objectUrl)
        } else {
          setPhotoPreview(objectUrl)
        }
      })
      .catch((photoError: unknown) => {
        if (!cancelled) setError(getErrorMessage(photoError))
      })

    return () => {
      cancelled = true
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [profile.photoAvailable, profile.photoFileName])

  const handlePhotoChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget
    const file = input.files?.[0]
    if (!file) return

    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError('Only JPG, PNG, and WEBP images are accepted.')
      input.value = ''
      return
    }
    if (file.size === 0 || file.size > MAX_PHOTO_BYTES) {
      setError('Profile photo must be between 1 byte and 2 MB.')
      input.value = ''
      return
    }

    setError(undefined)
    setMessage(undefined)
    setIsPhotoSaving(true)
    try {
      await onUploadPhoto(file)
      setPhotoName(file.name)
      setMessage('Profile photo updated.')
    } catch (uploadError) {
      setError(getErrorMessage(uploadError))
    } finally {
      setIsPhotoSaving(false)
      input.value = ''
    }
  }

  const handleRemovePhoto = async () => {
    setError(undefined)
    setMessage(undefined)
    setIsPhotoSaving(true)
    try {
      await onDeletePhoto()
      setPhotoPreview(null)
      setPhotoName(null)
      setMessage('Profile photo removed.')
    } catch (removeError) {
      setError(getErrorMessage(removeError))
    } finally {
      setIsPhotoSaving(false)
    }
  }

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!form.fullName.trim()) {
      setError('Full name is required.')
      return
    }
    if (form.mobile.trim() && !/^[6-9]\d{9}$/.test(form.mobile.trim())) {
      setError('Please enter a valid 10-digit Indian mobile number.')
      return
    }

    setError(undefined)
    setMessage(undefined)
    setIsSaving(true)
    try {
      await onSave({
        ...form,
        fullName: form.fullName.trim(),
        mobile: form.mobile.trim(),
        designation: form.designation.trim(),
        department: form.department.trim(),
      })
      setMessage('Profile details saved.')
    } catch (saveError) {
      setError(getErrorMessage(saveError))
    } finally {
      setIsSaving(false)
    }
  }

  const handleReset = () => {
    setForm({
      fullName: profile.fullName,
      mobile: profile.mobile,
      designation: profile.designation,
      department: profile.department,
    })
    setError(undefined)
    setMessage(undefined)
  }

  const inputClass =
    'mt-1.5 h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-dark focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/20'
  const labelClass = 'block text-xs font-semibold uppercase tracking-wider text-text-secondary'

  return (
    <Card hoverable={false}>
      <h2 className="border-b border-border pb-3 text-lg font-bold text-primary">
        Admin Profile
      </h2>

      <form onSubmit={handleSave} className="mt-5 space-y-5">
        <div className="flex flex-wrap items-center gap-4">
          {photoPreview ? (
            <img
              src={photoPreview}
              alt="Admin profile"
              className="h-16 w-16 rounded-full border border-border object-cover"
            />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-full border border-border bg-background text-primary">
              <User className="h-7 w-7" aria-hidden="true" />
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <label
              htmlFor="admProfilePhoto"
              className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border bg-surface px-3.5 py-2 text-xs font-semibold text-primary hover:border-secondary hover:text-secondary ${isPhotoSaving ? 'pointer-events-none opacity-60' : ''}`}
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isPhotoSaving ? 'Saving Photo…' : photoPreview ? 'Replace Photo' : 'Upload Photo'}</span>
              <input
                ref={fileInputRef}
                id="admProfilePhoto"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(event) => void handlePhotoChange(event)}
                disabled={isPhotoSaving}
                className="sr-only"
              />
            </label>
            {photoPreview && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void handleRemovePhoto()}
                disabled={isPhotoSaving}
              >
                <Trash2 className="h-3.5 w-3.5 text-error" aria-hidden="true" />
                <span>Remove</span>
              </Button>
            )}
            {photoName && (
              <span className="text-xs text-text-secondary">{photoName}</span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="admProfName" className={labelClass}>Full Name</label>
            <input
              id="admProfName"
              type="text"
              maxLength={200}
              value={form.fullName}
              onChange={(event) => setForm({ ...form, fullName: event.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="admProfEmail" className={labelClass}>Email Address</label>
            <input
              id="admProfEmail"
              type="email"
              value={profile.email}
              readOnly
              aria-describedby="admin-email-note"
              className={`${inputClass} cursor-not-allowed opacity-75`}
            />
            <p id="admin-email-note" className="mt-1 text-xs text-text-secondary">
              Email changes require a verification flow, which is not configured.
            </p>
          </div>
          <div>
            <label htmlFor="admProfMobile" className={labelClass}>Mobile Number</label>
            <input
              id="admProfMobile"
              type="tel"
              maxLength={10}
              value={form.mobile}
              onChange={(event) =>
                setForm({ ...form, mobile: event.target.value.replace(/\D/g, '') })
              }
              placeholder="10-digit mobile number"
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="admProfDesig" className={labelClass}>Designation</label>
            <input
              id="admProfDesig"
              type="text"
              maxLength={160}
              value={form.designation}
              onChange={(event) => setForm({ ...form, designation: event.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="admProfDept" className={labelClass}>Department</label>
            <input
              id="admProfDept"
              type="text"
              maxLength={160}
              value={form.department}
              onChange={(event) => setForm({ ...form, department: event.target.value })}
              className={inputClass}
            />
          </div>
        </div>

        {error && <p role="alert" className="text-xs text-error">{error}</p>}
        {message && (
          <div className="flex items-center gap-2 rounded-lg border border-success/30 bg-success/5 p-3 text-xs text-success">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{message}</span>
          </div>
        )}

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" size="sm" onClick={handleReset} disabled={isSaving}>
            Reset
          </Button>
          <Button type="submit" variant="primary" size="sm" disabled={isSaving}>
            {isSaving ? 'Saving…' : 'Save Profile'}
          </Button>
        </div>
      </form>
    </Card>
  )
}
