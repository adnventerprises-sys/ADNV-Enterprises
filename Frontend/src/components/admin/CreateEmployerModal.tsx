import { useEffect, useState, type FormEvent } from 'react'
import { X } from 'lucide-react'
import { Button, Card } from '../ui'
import {
  createAdminEmployer,
  type AdminEmployerRecord,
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

export interface CreateEmployerModalProps {
  isOpen: boolean
  initialCompanyName?: string
  onClose: () => void
  onCreated: (employer: AdminEmployerRecord) => void
}

export function CreateEmployerModal({
  isOpen,
  initialCompanyName = '',
  onClose,
  onCreated,
}: CreateEmployerModalProps) {
  const [companyName, setCompanyName] = useState('')
  const [companyLocation, setCompanyLocation] = useState('')
  const [contactPerson, setContactPerson] = useState('')
  const [designation, setDesignation] = useState('')
  const [officialEmail, setOfficialEmail] = useState('')
  const [mobile, setMobile] = useState('')
  const [industry, setIndustry] = useState('')
  const [companyType, setCompanyType] = useState('')
  const [companyWebsite, setCompanyWebsite] = useState('')
  const [aboutCompany, setAboutCompany] = useState('')
  const [error, setError] = useState<string | undefined>(undefined)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    if (!isOpen) return
    setCompanyName(initialCompanyName.trim())
    setCompanyLocation('')
    setContactPerson('')
    setDesignation('')
    setOfficialEmail('')
    setMobile('')
    setIndustry('')
    setCompanyType('')
    setCompanyWebsite('')
    setAboutCompany('')
    setError(undefined)
  }, [initialCompanyName, isOpen])

  if (!isOpen) return null

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const trimmedCompany = companyName.trim()
    const trimmedLocation = companyLocation.trim()
    const trimmedContact = contactPerson.trim()
    const trimmedEmail = officialEmail.trim().toLowerCase()
    const trimmedMobile = mobile.trim()
    const trimmedWebsite = companyWebsite.trim()

    if (!trimmedCompany || !trimmedLocation || !trimmedContact || !trimmedEmail || !trimmedMobile) {
      setError(
        'Company Name, Location, Contact Person, Official Email, and Mobile Number are required.',
      )
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid official email address.')
      return
    }
    if (!/^[6-9]\d{9}$/.test(trimmedMobile)) {
      setError('Please enter a valid 10-digit Indian mobile number.')
      return
    }
    if (trimmedWebsite) {
      try {
        new URL(trimmedWebsite)
      } catch {
        setError('Please enter a valid company website URL (e.g. https://company.com).')
        return
      }
    }

    setError(undefined)
    setIsSaving(true)
    try {
      const created = await createAdminEmployer({
        companyName: trimmedCompany,
        companyLocation: trimmedLocation,
        contactPerson: trimmedContact,
        officialEmail: trimmedEmail,
        mobile: trimmedMobile,
        industry: industry || null,
        companyType: companyType || null,
        companyWebsite: trimmedWebsite || null,
        designation: designation.trim() || null,
        aboutCompany: aboutCompany.trim() || null,
        status: 'Active',
      })
      onCreated(created)
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : 'Could not create the employer profile.',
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
      aria-labelledby="create-employer-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <Card
        hoverable={false}
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto"
      >
        <div className="flex items-center justify-between border-b border-border pb-3">
          <div>
            <h2
              id="create-employer-modal-title"
              className="text-xl font-bold text-primary"
            >
              Create Company Profile
            </h2>
            <p className="mt-0.5 text-xs text-text-secondary">
              Creates an active Employer Profile in Manage Employers and selects it for
              this job.
            </p>
          </div>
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
              <label htmlFor="newEmpCompanyName" className={labelClass}>
                Company Name *
              </label>
              <input
                id="newEmpCompanyName"
                type="text"
                maxLength={255}
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="e.g. Acme Pharma Pvt Ltd"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="newEmpLocation" className={labelClass}>
                Company Location *
              </label>
              <input
                id="newEmpLocation"
                type="text"
                maxLength={255}
                value={companyLocation}
                onChange={(e) => setCompanyLocation(e.target.value)}
                placeholder="e.g. Hyderabad, Telangana"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="newEmpContactPerson" className={labelClass}>
                Contact Person *
              </label>
              <input
                id="newEmpContactPerson"
                type="text"
                maxLength={200}
                value={contactPerson}
                onChange={(e) => setContactPerson(e.target.value)}
                placeholder="Full name"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="newEmpDesignation" className={labelClass}>
                Designation
              </label>
              <input
                id="newEmpDesignation"
                type="text"
                maxLength={160}
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                placeholder="e.g. HR Manager"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="newEmpEmail" className={labelClass}>
                Official Email *
              </label>
              <input
                id="newEmpEmail"
                type="email"
                maxLength={320}
                value={officialEmail}
                onChange={(e) => setOfficialEmail(e.target.value)}
                placeholder="hr@company.com"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="newEmpMobile" className={labelClass}>
                Mobile Number *
              </label>
              <input
                id="newEmpMobile"
                type="tel"
                maxLength={10}
                value={mobile}
                onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                placeholder="10-digit Indian mobile"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="newEmpIndustry" className={labelClass}>
                Industry
              </label>
              <select
                id="newEmpIndustry"
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                className={inputClass}
              >
                <option value="">Select industry (optional)</option>
                {INDUSTRY_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="newEmpType" className={labelClass}>
                Company Type
              </label>
              <select
                id="newEmpType"
                value={companyType}
                onChange={(e) => setCompanyType(e.target.value)}
                className={inputClass}
              >
                <option value="">Select type (optional)</option>
                {COMPANY_TYPE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="newEmpWebsite" className={labelClass}>
                Company Website
              </label>
              <input
                id="newEmpWebsite"
                type="url"
                maxLength={2048}
                value={companyWebsite}
                onChange={(e) => setCompanyWebsite(e.target.value)}
                placeholder="https://company.com"
                className={inputClass}
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="newEmpAbout" className={labelClass}>
                About Company
              </label>
              <textarea
                id="newEmpAbout"
                rows={2}
                maxLength={5000}
                value={aboutCompany}
                onChange={(e) => setAboutCompany(e.target.value)}
                placeholder="Brief company overview (optional)"
                className="mt-1.5 w-full rounded-lg border border-border bg-surface p-3 text-sm text-text-dark"
              />
            </div>
          </div>

          {error && (
            <p role="alert" className="text-sm text-error">
              {error}
            </p>
          )}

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
            <Button type="submit" variant="primary" size="sm" isLoading={isSaving}>
              Create &amp; Select Company
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
