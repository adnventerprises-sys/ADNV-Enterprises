import { useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  Trash2,
  Upload,
} from 'lucide-react'
import { Badge, Button, Card } from '../../components/ui'

const INDUSTRY_OPTIONS = [
  'Pharmaceutical',
  'Chemical',
  'Manufacturing',
  'BPO',
  'HR & Corporate',
  'Other',
] as const

const COMPANY_SIZE_OPTIONS = [
  '1–10 Employees',
  '11–50 Employees',
  '51–200 Employees',
  '201–500 Employees',
  '500+ Employees',
] as const

const COMPANY_TYPE_OPTIONS = [
  'Private Limited',
  'Public Limited',
  'Partnership',
  'Proprietorship',
  'LLP',
  'Other',
] as const

const MAX_LOGO_BYTES = 2 * 1024 * 1024 // 2 MB
const ACCEPTED_LOGO_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']

interface EmployerProfileState {
  companyName: string
  companyWebsite: string
  industry: string
  companySize: string
  yearEstablished: string
  companyType: string
  contactPerson: string
  designation: string
  officialEmail: string
  mobile: string
  alternateMobile: string
  country: string
  state: string
  city: string
  locality: string
  pinCode: string
  completeAddress: string
  aboutCompany: string
  companyServices: string
  hiringAreas: string
}

const INITIAL_STATE: EmployerProfileState = {
  companyName: '',
  companyWebsite: '',
  industry: '',
  companySize: '',
  yearEstablished: '',
  companyType: '',
  contactPerson: '',
  designation: '',
  officialEmail: '',
  mobile: '',
  alternateMobile: '',
  country: 'India',
  state: '',
  city: '',
  locality: '',
  pinCode: '',
  completeAddress: '',
  aboutCompany: '',
  companyServices: '',
  hiringAreas: '',
}

type FormErrors = Partial<Record<keyof EmployerProfileState | 'logo', string>>

export function EmployerProfile() {
  const [form, setForm] = useState<EmployerProfileState>(INITIAL_STATE)
  const [logoPreview, setLogoPreview] = useState<string | null>(null)
  const [logoName, setLogoName] = useState<string | null>(null)
  const [errors, setErrors] = useState<FormErrors>({})
  const [saveMessage, setSaveMessage] = useState<string | undefined>(undefined)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const requiredFields: Array<{ key: keyof EmployerProfileState; label: string }> = [
    { key: 'companyName', label: 'Company Name' },
    { key: 'industry', label: 'Industry' },
    { key: 'companySize', label: 'Company Size' },
    { key: 'companyType', label: 'Company Type' },
    { key: 'contactPerson', label: 'Contact Person Name' },
    { key: 'officialEmail', label: 'Official Email Address' },
    { key: 'mobile', label: 'Mobile Number' },
    { key: 'country', label: 'Country' },
    { key: 'state', label: 'State' },
    { key: 'city', label: 'City' },
    { key: 'pinCode', label: 'PIN Code' },
    { key: 'completeAddress', label: 'Complete Address' },
    { key: 'aboutCompany', label: 'About Company' },
  ]

  const { completionPercentage, missingFields } = useMemo(() => {
    const missing = requiredFields
      .filter(({ key }) => !form[key].trim())
      .map(({ label }) => label)
    const completedCount = requiredFields.length - missing.length
    const pct = Math.round((completedCount / requiredFields.length) * 100)
    return { completionPercentage: pct, missingFields: missing }
  }, [form])

  const updateField = <K extends keyof EmployerProfileState>(
    key: K,
    value: EmployerProfileState[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    setSaveMessage(undefined)
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }))
    }
  }

  const handleLogoChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    if (!ACCEPTED_LOGO_TYPES.includes(file.type)) {
      setErrors((prev) => ({
        ...prev,
        logo: 'Only JPG, JPEG, PNG, and WEBP images are accepted.',
      }))
      return
    }

    if (file.size > MAX_LOGO_BYTES) {
      setErrors((prev) => ({
        ...prev,
        logo: 'Company logo must be 2 MB or smaller.',
      }))
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      setLogoPreview(typeof reader.result === 'string' ? reader.result : null)
      setLogoName(file.name)
      setErrors((prev) => ({ ...prev, logo: undefined }))
    }
    reader.readAsDataURL(file)
  }

  const removeLogo = () => {
    setLogoPreview(null)
    setLogoName(null)
    setErrors((prev) => ({ ...prev, logo: undefined }))
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const validate = (): boolean => {
    const nextErrors: FormErrors = {}

    if (!form.companyName.trim()) nextErrors.companyName = 'Company name is required.'
    if (!form.industry) nextErrors.industry = 'Please select an industry.'
    if (!form.companySize) nextErrors.companySize = 'Please select company size.'
    if (!form.companyType) nextErrors.companyType = 'Please select company type.'

    if (form.companyWebsite.trim()) {
      try {
        const url = new URL(form.companyWebsite.trim())
        if (url.protocol !== 'http:' && url.protocol !== 'https:') {
          nextErrors.companyWebsite = 'Website URL must start with http:// or https://.'
        }
      } catch {
        nextErrors.companyWebsite = 'Please enter a valid website URL.'
      }
    }

    if (!form.contactPerson.trim()) {
      nextErrors.contactPerson = 'Contact person name is required.'
    }
    if (!form.officialEmail.trim()) {
      nextErrors.officialEmail = 'Official email address is required.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.officialEmail.trim())) {
      nextErrors.officialEmail = 'Please enter a valid email address.'
    }

    if (!form.mobile.trim()) {
      nextErrors.mobile = 'Mobile number is required.'
    } else if (!/^[6-9]\d{9}$/.test(form.mobile.trim())) {
      nextErrors.mobile = 'Please enter a valid 10-digit Indian mobile number.'
    }

    if (
      form.alternateMobile.trim() &&
      !/^[6-9]\d{9}$/.test(form.alternateMobile.trim())
    ) {
      nextErrors.alternateMobile =
        'Please enter a valid 10-digit Indian mobile number.'
    }

    if (!form.country.trim()) nextErrors.country = 'Country is required.'
    if (!form.state.trim()) nextErrors.state = 'State is required.'
    if (!form.city.trim()) nextErrors.city = 'City is required.'

    if (!form.pinCode.trim()) {
      nextErrors.pinCode = 'PIN code is required.'
    } else if (!/^\d{6}$/.test(form.pinCode.trim())) {
      nextErrors.pinCode = 'PIN code must be a 6-digit number.'
    }

    if (!form.completeAddress.trim()) {
      nextErrors.completeAddress = 'Complete address is required.'
    }

    if (!form.aboutCompany.trim()) {
      nextErrors.aboutCompany = 'About company is required.'
    } else if (form.aboutCompany.trim().length > 1000) {
      nextErrors.aboutCompany = 'About company must be 1000 characters or fewer.'
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!validate()) return
    setSaveMessage(
      'Company profile validated successfully in demo mode. Backend integration is required to save this information permanently.'
    )
  }

  const handleReset = () => {
    if (window.confirm('Are you sure you want to reset all entered company details?')) {
      setForm(INITIAL_STATE)
      removeLogo()
      setErrors({})
      setSaveMessage(undefined)
    }
  }

  const inputClass =
    'mt-1.5 h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-dark placeholder:text-text-secondary focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/20'
  const labelClass = 'block text-xs font-semibold uppercase tracking-wider text-text-secondary'

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <Link
          to="/employer/dashboard"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-secondary hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Dashboard</span>
        </Link>
      </div>

      {/* Header */}
      <Card hoverable={false}>
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-primary">Company Profile</h1>
            <p className="mt-1 text-sm text-text-secondary">
              Manage your organization&apos;s details, contact information, and hiring
              overview.
            </p>
          </div>
          <Badge variant="neutral">Frontend Demo – Backend Pending</Badge>
        </div>
      </Card>

      {/* Profile Completion */}
      <Card hoverable={false}>
        <div className="flex items-center justify-between text-sm">
          <span className="font-bold text-primary">Profile Completion</span>
          <span className="font-bold text-secondary">{completionPercentage}%</span>
        </div>
        <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-background">
          <div
            className="h-full rounded-full bg-secondary transition-all duration-300"
            style={{ width: `${completionPercentage}%` }}
          />
        </div>
        {missingFields.length > 0 && (
          <p className="mt-2.5 text-xs text-text-secondary">
            Missing required fields: {missingFields.join(', ')}
          </p>
        )}
      </Card>

      <form onSubmit={handleSave} noValidate className="space-y-6">
        {/* Basic Information */}
        <Card hoverable={false}>
          <h2 className="border-b border-border pb-3 text-lg font-bold text-primary">
            Basic Information
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="empProfName" className={labelClass}>
                Company Name <span className="text-error">*</span>
              </label>
              <input
                id="empProfName"
                type="text"
                maxLength={120}
                value={form.companyName}
                onChange={(e) => updateField('companyName', e.target.value)}
                placeholder="Enter company name"
                className={inputClass}
              />
              {errors.companyName && (
                <p className="mt-1 text-xs text-error">{errors.companyName}</p>
              )}
            </div>

            <div>
              <label htmlFor="empProfWebsite" className={labelClass}>
                Company Website
              </label>
              <input
                id="empProfWebsite"
                type="url"
                value={form.companyWebsite}
                onChange={(e) => updateField('companyWebsite', e.target.value)}
                placeholder="https://example.com"
                className={inputClass}
              />
              {errors.companyWebsite && (
                <p className="mt-1 text-xs text-error">{errors.companyWebsite}</p>
              )}
            </div>

            <div>
              <label htmlFor="empProfIndustry" className={labelClass}>
                Industry <span className="text-error">*</span>
              </label>
              <select
                id="empProfIndustry"
                value={form.industry}
                onChange={(e) => updateField('industry', e.target.value)}
                className={inputClass}
              >
                <option value="">Select industry</option>
                {INDUSTRY_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
              {errors.industry && (
                <p className="mt-1 text-xs text-error">{errors.industry}</p>
              )}
            </div>

            <div>
              <label htmlFor="empProfSize" className={labelClass}>
                Company Size <span className="text-error">*</span>
              </label>
              <select
                id="empProfSize"
                value={form.companySize}
                onChange={(e) => updateField('companySize', e.target.value)}
                className={inputClass}
              >
                <option value="">Select company size</option>
                {COMPANY_SIZE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
              {errors.companySize && (
                <p className="mt-1 text-xs text-error">{errors.companySize}</p>
              )}
            </div>

            <div>
              <label htmlFor="empProfYear" className={labelClass}>
                Year Established
              </label>
              <input
                id="empProfYear"
                type="number"
                min={1900}
                max={2030}
                value={form.yearEstablished}
                onChange={(e) => updateField('yearEstablished', e.target.value)}
                placeholder="e.g. 2015"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="empProfType" className={labelClass}>
                Company Type <span className="text-error">*</span>
              </label>
              <select
                id="empProfType"
                value={form.companyType}
                onChange={(e) => updateField('companyType', e.target.value)}
                className={inputClass}
              >
                <option value="">Select company type</option>
                {COMPANY_TYPE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
              {errors.companyType && (
                <p className="mt-1 text-xs text-error">{errors.companyType}</p>
              )}
            </div>

            {/* Company Logo Upload */}
            <div className="sm:col-span-2">
              <span className={labelClass}>Company Logo (JPG, PNG, WEBP – Max 2 MB)</span>
              <div className="mt-2 flex flex-wrap items-center gap-4">
                {logoPreview ? (
                  <div className="flex items-center gap-4 rounded-xl border border-border bg-background/60 p-3">
                    <img
                      src={logoPreview}
                      alt="Company logo preview"
                      className="h-14 w-14 rounded-lg object-cover"
                    />
                    <div>
                      <p className="text-sm font-semibold text-text-dark">{logoName}</p>
                      <button
                        type="button"
                        onClick={removeLogo}
                        className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-error hover:underline"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex h-16 w-16 items-center justify-center rounded-xl border border-border bg-background text-primary">
                    <Building2 className="h-7 w-7" aria-hidden="true" />
                  </div>
                )}

                <label
                  htmlFor="companyLogo"
                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border bg-surface px-4 py-2 text-sm font-semibold text-primary hover:border-secondary hover:text-secondary"
                >
                  <Upload className="h-4 w-4" aria-hidden="true" />
                  <span>{logoPreview ? 'Replace Logo' : 'Upload Logo'}</span>
                  <input
                    ref={fileInputRef}
                    id="companyLogo"
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                    onChange={handleLogoChange}
                    className="sr-only"
                  />
                </label>
              </div>
              {errors.logo && <p className="mt-1.5 text-xs text-error">{errors.logo}</p>}
            </div>
          </div>
        </Card>

        {/* Contact Information */}
        <Card hoverable={false}>
          <h2 className="border-b border-border pb-3 text-lg font-bold text-primary">
            Contact Information
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="empProfContact" className={labelClass}>
                Contact Person Name <span className="text-error">*</span>
              </label>
              <input
                id="empProfContact"
                type="text"
                value={form.contactPerson}
                onChange={(e) => updateField('contactPerson', e.target.value)}
                placeholder="Enter contact person name"
                className={inputClass}
              />
              {errors.contactPerson && (
                <p className="mt-1 text-xs text-error">{errors.contactPerson}</p>
              )}
            </div>

            <div>
              <label htmlFor="empProfDesignation" className={labelClass}>
                Designation
              </label>
              <input
                id="empProfDesignation"
                type="text"
                value={form.designation}
                onChange={(e) => updateField('designation', e.target.value)}
                placeholder="e.g. HR Manager"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="empProfEmail" className={labelClass}>
                Official Email Address <span className="text-error">*</span>
              </label>
              <input
                id="empProfEmail"
                type="email"
                value={form.officialEmail}
                onChange={(e) => updateField('officialEmail', e.target.value)}
                placeholder="hr@company.com"
                className={inputClass}
              />
              {errors.officialEmail && (
                <p className="mt-1 text-xs text-error">{errors.officialEmail}</p>
              )}
            </div>

            <div>
              <label htmlFor="empProfMobile" className={labelClass}>
                Mobile Number <span className="text-error">*</span>
              </label>
              <input
                id="empProfMobile"
                type="tel"
                maxLength={10}
                value={form.mobile}
                onChange={(e) =>
                  updateField('mobile', e.target.value.replace(/\D/g, ''))
                }
                placeholder="10-digit Indian mobile number"
                className={inputClass}
              />
              {errors.mobile && (
                <p className="mt-1 text-xs text-error">{errors.mobile}</p>
              )}
            </div>

            <div>
              <label htmlFor="empProfAltMobile" className={labelClass}>
                Alternate Contact Number
              </label>
              <input
                id="empProfAltMobile"
                type="tel"
                maxLength={10}
                value={form.alternateMobile}
                onChange={(e) =>
                  updateField('alternateMobile', e.target.value.replace(/\D/g, ''))
                }
                placeholder="10-digit mobile number (optional)"
                className={inputClass}
              />
              {errors.alternateMobile && (
                <p className="mt-1 text-xs text-error">{errors.alternateMobile}</p>
              )}
            </div>
          </div>
        </Card>

        {/* Company Address */}
        <Card hoverable={false}>
          <h2 className="border-b border-border pb-3 text-lg font-bold text-primary">
            Company Address
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label htmlFor="empProfCountry" className={labelClass}>
                Country <span className="text-error">*</span>
              </label>
              <input
                id="empProfCountry"
                type="text"
                value={form.country}
                onChange={(e) => updateField('country', e.target.value)}
                className={inputClass}
              />
              {errors.country && (
                <p className="mt-1 text-xs text-error">{errors.country}</p>
              )}
            </div>

            <div>
              <label htmlFor="empProfState" className={labelClass}>
                State <span className="text-error">*</span>
              </label>
              <input
                id="empProfState"
                type="text"
                value={form.state}
                onChange={(e) => updateField('state', e.target.value)}
                placeholder="e.g. Telangana"
                className={inputClass}
              />
              {errors.state && (
                <p className="mt-1 text-xs text-error">{errors.state}</p>
              )}
            </div>

            <div>
              <label htmlFor="empProfCity" className={labelClass}>
                City <span className="text-error">*</span>
              </label>
              <input
                id="empProfCity"
                type="text"
                value={form.city}
                onChange={(e) => updateField('city', e.target.value)}
                placeholder="e.g. Hyderabad"
                className={inputClass}
              />
              {errors.city && <p className="mt-1 text-xs text-error">{errors.city}</p>}
            </div>

            <div>
              <label htmlFor="empProfLocality" className={labelClass}>
                Area / Locality
              </label>
              <input
                id="empProfLocality"
                type="text"
                value={form.locality}
                onChange={(e) => updateField('locality', e.target.value)}
                placeholder="e.g. Kukatpally"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="empProfPin" className={labelClass}>
                PIN Code <span className="text-error">*</span>
              </label>
              <input
                id="empProfPin"
                type="text"
                maxLength={6}
                value={form.pinCode}
                onChange={(e) =>
                  updateField('pinCode', e.target.value.replace(/\D/g, ''))
                }
                placeholder="6-digit PIN code"
                className={inputClass}
              />
              {errors.pinCode && (
                <p className="mt-1 text-xs text-error">{errors.pinCode}</p>
              )}
            </div>

            <div className="sm:col-span-2 lg:col-span-3">
              <label htmlFor="empProfAddress" className={labelClass}>
                Complete Address <span className="text-error">*</span>
              </label>
              <textarea
                id="empProfAddress"
                rows={2}
                maxLength={300}
                value={form.completeAddress}
                onChange={(e) => updateField('completeAddress', e.target.value)}
                placeholder="Enter complete office address"
                className="mt-1.5 w-full rounded-lg border border-border bg-surface p-3 text-sm text-text-dark"
              />
              {errors.completeAddress && (
                <p className="mt-1 text-xs text-error">{errors.completeAddress}</p>
              )}
            </div>
          </div>
        </Card>

        {/* Company Description */}
        <Card hoverable={false}>
          <h2 className="border-b border-border pb-3 text-lg font-bold text-primary">
            Company Description
          </h2>
          <div className="mt-5 space-y-4">
            <div>
              <label htmlFor="empProfAbout" className={labelClass}>
                About Company <span className="text-error">*</span>
              </label>
              <textarea
                id="empProfAbout"
                rows={4}
                maxLength={1000}
                value={form.aboutCompany}
                onChange={(e) => updateField('aboutCompany', e.target.value)}
                placeholder="Describe your organization and operations"
                className="mt-1.5 w-full rounded-lg border border-border bg-surface p-3 text-sm text-text-dark"
              />
              {errors.aboutCompany && (
                <p className="mt-1 text-xs text-error">{errors.aboutCompany}</p>
              )}
            </div>

            <div>
              <label htmlFor="empProfServices" className={labelClass}>
                Company Services
              </label>
              <textarea
                id="empProfServices"
                rows={2}
                maxLength={500}
                value={form.companyServices}
                onChange={(e) => updateField('companyServices', e.target.value)}
                placeholder="Key products or services offered"
                className="mt-1.5 w-full rounded-lg border border-border bg-surface p-3 text-sm text-text-dark"
              />
            </div>

            <div>
              <label htmlFor="empProfHiring" className={labelClass}>
                Key Skills / Hiring Areas
              </label>
              <textarea
                id="empProfHiring"
                rows={2}
                maxLength={500}
                value={form.hiringAreas}
                onChange={(e) => updateField('hiringAreas', e.target.value)}
                placeholder="e.g. Production, Quality, Operations, Customer Support"
                className="mt-1.5 w-full rounded-lg border border-border bg-surface p-3 text-sm text-text-dark"
              />
            </div>
          </div>
        </Card>

        {saveMessage && (
          <div className="flex items-center gap-2 rounded-lg border border-success/30 bg-success/5 p-3.5 text-sm text-success">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{saveMessage}</span>
          </div>
        )}

        <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
          <Button type="button" variant="outline" size="md" onClick={handleReset}>
            Reset Form
          </Button>
          <Button type="submit" variant="primary" size="md">
            Save Profile
          </Button>
        </div>
      </form>
    </div>
  )
}
