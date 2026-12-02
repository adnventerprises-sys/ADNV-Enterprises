import { useState, type FormEvent } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { Button, Card } from '../ui'
import {
  createPublicHiringRequest,
  type HiringRequestEmailStatus,
} from '../../services/publicHiringRequests'

const INDUSTRY_OPTIONS = [
  'Pharmaceutical',
  'Chemical',
  'Manufacturing',
  'BPO',
  'HR and Corporate',
  'Other',
] as const

const EMPLOYMENT_TYPE_OPTIONS = [
  'Full-time',
  'Part-time',
  'Contract',
  'Apprenticeship',
] as const

const EXPERIENCE_OPTIONS = [
  'Fresher',
  '0–1 Years',
  '1–2 Years',
  '2–5 Years',
  '5+ Years',
] as const

const EMPLOYMENT_TYPE_VALUES = {
  'Full-time': 'FULL_TIME',
  'Part-time': 'PART_TIME',
  Contract: 'CONTRACT',
  Apprenticeship: 'APPRENTICESHIP',
} as const

interface EmployerFormState {
  companyName: string
  contactPerson: string
  officialEmail: string
  mobile: string
  companyLocation: string
  companyWebsite: string
  jobTitle: string
  industry: string
  openings: string
  employmentType: (typeof EMPLOYMENT_TYPE_OPTIONS)[number] | ''
  qualification: string
  experience: string
  salaryRange: string
  jobLocation: string
  jobDescription: string
  requiredSkills: string
  additionalMessage: string
  consent: boolean
}

const INITIAL_STATE: EmployerFormState = {
  companyName: '',
  contactPerson: '',
  officialEmail: '',
  mobile: '',
  companyLocation: '',
  companyWebsite: '',
  jobTitle: '',
  industry: '',
  openings: '',
  employmentType: '',
  qualification: '',
  experience: '',
  salaryRange: '',
  jobLocation: '',
  jobDescription: '',
  requiredSkills: '',
  additionalMessage: '',
  consent: false,
}

type FormErrors = Partial<Record<keyof EmployerFormState, string>>

export function HiringRequirementForm() {
  const [form, setForm] = useState<EmployerFormState>(INITIAL_STATE)
  const [errors, setErrors] = useState<FormErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [submitError, setSubmitError] = useState<string>()
  const [emailNotifications, setEmailNotifications] = useState<{
    admin: HiringRequestEmailStatus
    submitter: HiringRequestEmailStatus
  }>()

  const updateField = <K extends keyof EmployerFormState>(
    key: K,
    value: EmployerFormState[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }))
    }
  }

  const validate = (): boolean => {
    const nextErrors: FormErrors = {}

    if (!form.companyName.trim()) nextErrors.companyName = 'Company name is required.'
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

    if (!form.companyLocation.trim()) {
      nextErrors.companyLocation = 'Company location is required.'
    }

    if (form.companyWebsite.trim()) {
      try {
        const url = new URL(form.companyWebsite.trim())
        if (url.protocol !== 'http:' && url.protocol !== 'https:') {
          nextErrors.companyWebsite = 'Website URL must start with http:// or https://.'
        }
      } catch {
        nextErrors.companyWebsite =
          'Please enter a valid website URL (e.g. https://example.com).'
      }
    }

    if (!form.jobTitle.trim()) nextErrors.jobTitle = 'Job title / position is required.'
    if (!form.industry) nextErrors.industry = 'Please select an industry.'

    const openingsNum = Number(form.openings)
    if (!form.openings.trim()) {
      nextErrors.openings = 'Number of openings is required.'
    } else if (!Number.isInteger(openingsNum) || openingsNum <= 0) {
      nextErrors.openings = 'Number of openings must be a positive whole number.'
    }

    if (!form.employmentType) {
      nextErrors.employmentType = 'Please select an employment type.'
    }
    if (!form.qualification.trim()) {
      nextErrors.qualification = 'Required qualification is required.'
    }
    if (!form.experience) {
      nextErrors.experience = 'Please select required experience.'
    }
    if (!form.jobLocation.trim()) {
      nextErrors.jobLocation = 'Job location is required.'
    }
    if (!form.jobDescription.trim()) {
      nextErrors.jobDescription = 'Job description / responsibilities are required.'
    }
    if (!form.consent) {
      nextErrors.consent = 'Please confirm authorization before submitting.'
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!validate()) {
      window.setTimeout(() => {
        const summary = document.getElementById('hiring-requirement-validation-summary')
        summary?.scrollIntoView({ behavior: 'smooth', block: 'center' })
        summary?.focus()
      }, 0)
      return
    }
    if (!form.employmentType) {
      setErrors((previous) => ({
        ...previous,
        employmentType: 'Please select an employment type.',
      }))
      return
    }

    setIsSubmitting(true)
    setSubmitError(undefined)
    try {
      const result = await createPublicHiringRequest({
        companyName: form.companyName.trim(),
        contactPerson: form.contactPerson.trim(),
        officialEmail: form.officialEmail.trim(),
        mobile: form.mobile.trim(),
        companyLocation: form.companyLocation.trim(),
        companyWebsite: form.companyWebsite.trim() || null,
        jobTitle: form.jobTitle.trim(),
        industry: form.industry,
        openings: Number(form.openings),
        employmentType: EMPLOYMENT_TYPE_VALUES[form.employmentType],
        qualification: form.qualification.trim(),
        experience: form.experience,
        salaryRange: form.salaryRange.trim() || null,
        jobLocation: form.jobLocation.trim(),
        jobDescription: form.jobDescription.trim(),
        requiredSkills: form.requiredSkills.trim() || null,
        additionalMessage: form.additionalMessage.trim() || null,
        consentAccepted: true,
      })
      setEmailNotifications(result.emailNotifications)
      setIsSubmitted(true)
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : 'Your hiring requirement could not be submitted. Please try again.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  const inputClass =
    'mt-1.5 h-11 w-full rounded-lg border border-border bg-surface px-3.5 text-sm text-text-dark placeholder:text-text-secondary focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/20'
  const labelClass = 'block text-sm font-medium text-text-dark'
  const validationMessages = Object.values(errors).filter(
    (message): message is string => Boolean(message),
  )

  if (isSubmitted) {
    return (
      <Card hoverable={false} className="mx-auto max-w-3xl p-8 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-success/10 text-success">
          <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
        </div>
        <h3 className="text-xl font-bold text-primary">
          Hiring Requirement Submitted
        </h3>
        <p className="mt-3 text-sm leading-relaxed text-text-secondary sm:text-base">
          Your hiring requirement for <strong>{form.jobTitle}</strong> has been received
          by ADNV Enterprises for review.
        </p>
        {emailNotifications && (
          <div className="mt-4 text-sm text-text-secondary" role="status">
            <p>
              Admin notification to ADNV:{' '}
              {emailNotifications.admin === 'sent'
                ? 'sent'
                : emailNotifications.admin === 'not_configured'
                  ? 'email is not configured'
                  : 'could not be sent'}
              .
            </p>
            <p>
              Confirmation to {form.officialEmail}:{' '}
              {emailNotifications.submitter === 'sent'
                ? 'sent'
                : emailNotifications.submitter === 'not_configured'
                  ? 'email is not configured'
                  : 'could not be sent'}
              .
            </p>
          </div>
        )}
        <div className="mt-6">
          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={() => {
              setForm(INITIAL_STATE)
              setErrors({})
              setSubmitError(undefined)
              setEmailNotifications(undefined)
              setIsSubmitted(false)
            }}
          >
            Submit Another Requirement
          </Button>
        </div>
      </Card>
    )
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-8">
      {/* Section A – Company Information */}
      <Card hoverable={false}>
        <h3 className="border-b border-border pb-3 text-lg font-bold text-primary">
          Section A – Company Information
        </h3>
        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="companyName" className={labelClass}>
              Company Name <span className="text-error">*</span>
            </label>
            <input
              id="companyName"
              type="text"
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
            <label htmlFor="contactPerson" className={labelClass}>
              Contact Person Name <span className="text-error">*</span>
            </label>
            <input
              id="contactPerson"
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
            <label htmlFor="officialEmail" className={labelClass}>
              Official Email Address <span className="text-error">*</span>
            </label>
            <input
              id="officialEmail"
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
            <label htmlFor="empMobile" className={labelClass}>
              Mobile Number <span className="text-error">*</span>
            </label>
            <input
              id="empMobile"
              type="tel"
              inputMode="numeric"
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
            <label htmlFor="companyLocation" className={labelClass}>
              Company Location <span className="text-error">*</span>
            </label>
            <input
              id="companyLocation"
              type="text"
              value={form.companyLocation}
              onChange={(e) => updateField('companyLocation', e.target.value)}
              placeholder="e.g. Hyderabad, Telangana"
              className={inputClass}
            />
            {errors.companyLocation && (
              <p className="mt-1 text-xs text-error">{errors.companyLocation}</p>
            )}
          </div>

          <div>
            <label htmlFor="companyWebsite" className={labelClass}>
              Company Website
            </label>
            <input
              id="companyWebsite"
              type="url"
              value={form.companyWebsite}
              onChange={(e) => updateField('companyWebsite', e.target.value)}
              placeholder="https://example.com (optional)"
              className={inputClass}
            />
            {errors.companyWebsite && (
              <p className="mt-1 text-xs text-error">{errors.companyWebsite}</p>
            )}
          </div>
        </div>
      </Card>

      {/* Section B – Hiring Requirements */}
      <Card hoverable={false}>
        <h3 className="border-b border-border pb-3 text-lg font-bold text-primary">
          Section B – Hiring Requirements
        </h3>
        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="jobTitle" className={labelClass}>
              Job Title / Position <span className="text-error">*</span>
            </label>
            <input
              id="jobTitle"
              type="text"
              value={form.jobTitle}
              onChange={(e) => updateField('jobTitle', e.target.value)}
              placeholder="e.g. Production Operator"
              className={inputClass}
            />
            {errors.jobTitle && (
              <p className="mt-1 text-xs text-error">{errors.jobTitle}</p>
            )}
          </div>

          <div>
            <label htmlFor="empIndustry" className={labelClass}>
              Industry <span className="text-error">*</span>
            </label>
            <select
              id="empIndustry"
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
            <label htmlFor="openings" className={labelClass}>
              Number of Openings <span className="text-error">*</span>
            </label>
            <input
              id="openings"
              type="number"
              min={1}
              step={1}
              value={form.openings}
              onChange={(e) => updateField('openings', e.target.value)}
              placeholder="e.g. 5"
              className={inputClass}
            />
            {errors.openings && (
              <p className="mt-1 text-xs text-error">{errors.openings}</p>
            )}
          </div>

          <div>
            <label htmlFor="employmentType" className={labelClass}>
              Employment Type <span className="text-error">*</span>
            </label>
            <select
              id="employmentType"
              value={form.employmentType}
              onChange={(e) =>
                updateField(
                  'employmentType',
                  EMPLOYMENT_TYPE_OPTIONS.find(
                    (option) => option === e.target.value,
                  ) ?? '',
                )
              }
              className={inputClass}
            >
              <option value="">Select employment type</option>
              {EMPLOYMENT_TYPE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
            {errors.employmentType && (
              <p className="mt-1 text-xs text-error">{errors.employmentType}</p>
            )}
          </div>

          <div>
            <label htmlFor="empQualification" className={labelClass}>
              Required Qualification <span className="text-error">*</span>
            </label>
            <input
              id="empQualification"
              type="text"
              value={form.qualification}
              onChange={(e) => updateField('qualification', e.target.value)}
              placeholder="e.g. ITI / Diploma / Any Degree"
              className={inputClass}
            />
            {errors.qualification && (
              <p className="mt-1 text-xs text-error">{errors.qualification}</p>
            )}
          </div>

          <div>
            <label htmlFor="empExperience" className={labelClass}>
              Experience Required <span className="text-error">*</span>
            </label>
            <select
              id="empExperience"
              value={form.experience}
              onChange={(e) => updateField('experience', e.target.value)}
              className={inputClass}
            >
              <option value="">Select experience</option>
              {EXPERIENCE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
            {errors.experience && (
              <p className="mt-1 text-xs text-error">{errors.experience}</p>
            )}
          </div>

          <div>
            <label htmlFor="salaryRange" className={labelClass}>
              Salary Range
            </label>
            <input
              id="salaryRange"
              type="text"
              value={form.salaryRange}
              onChange={(e) => updateField('salaryRange', e.target.value)}
              placeholder="e.g. ₹15,000 – ₹22,000/month (optional)"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="jobLocation" className={labelClass}>
              Job Location <span className="text-error">*</span>
            </label>
            <input
              id="jobLocation"
              type="text"
              value={form.jobLocation}
              onChange={(e) => updateField('jobLocation', e.target.value)}
              placeholder="e.g. Kukatpally, Hyderabad"
              className={inputClass}
            />
            {errors.jobLocation && (
              <p className="mt-1 text-xs text-error">{errors.jobLocation}</p>
            )}
          </div>
        </div>
      </Card>

      {/* Section C – Additional Details */}
      <Card hoverable={false}>
        <h3 className="border-b border-border pb-3 text-lg font-bold text-primary">
          Section C – Additional Details
        </h3>
        <div className="mt-5 space-y-5">
          <div>
            <label htmlFor="jobDescription" className={labelClass}>
              Job Description / Responsibilities <span className="text-error">*</span>
            </label>
            <textarea
              id="jobDescription"
              rows={4}
              value={form.jobDescription}
              onChange={(e) => updateField('jobDescription', e.target.value)}
              placeholder="Describe the key responsibilities and role expectations"
              className="mt-1.5 w-full rounded-lg border border-border bg-surface p-3.5 text-sm text-text-dark placeholder:text-text-secondary focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/20"
            />
            {errors.jobDescription && (
              <p className="mt-1 text-xs text-error">{errors.jobDescription}</p>
            )}
          </div>

          <div>
            <label htmlFor="requiredSkills" className={labelClass}>
              Required Skills
            </label>
            <textarea
              id="requiredSkills"
              rows={2}
              value={form.requiredSkills}
              onChange={(e) => updateField('requiredSkills', e.target.value)}
              placeholder="List key skills or competencies (optional)"
              className="mt-1.5 w-full rounded-lg border border-border bg-surface p-3.5 text-sm text-text-dark placeholder:text-text-secondary focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/20"
            />
          </div>

          <div>
            <label htmlFor="additionalMessage" className={labelClass}>
              Additional Message
            </label>
            <textarea
              id="additionalMessage"
              rows={2}
              value={form.additionalMessage}
              onChange={(e) => updateField('additionalMessage', e.target.value)}
              placeholder="Any other hiring notes or timelines (optional)"
              className="mt-1.5 w-full rounded-lg border border-border bg-surface p-3.5 text-sm text-text-dark placeholder:text-text-secondary focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/20"
            />
          </div>
        </div>
      </Card>

      {/* Section D – Consent */}
      <Card hoverable={false}>
        <label className="flex items-start gap-3 text-sm text-text-dark">
          <input
            type="checkbox"
            checked={form.consent}
            onChange={(e) => updateField('consent', e.target.checked)}
            className="mt-1 h-4 w-4 rounded border-border text-primary focus:ring-secondary"
          />
          <span>
            I confirm that the information provided is accurate and authorize ADNV
            Enterprises to contact me regarding this hiring requirement.{' '}
            <span className="text-error">*</span>
          </span>
        </label>
        {errors.consent && (
          <p className="mt-1.5 text-xs text-error">{errors.consent}</p>
        )}
      </Card>

      {validationMessages.length > 0 && (
        <div
          id="hiring-requirement-validation-summary"
          role="alert"
          tabIndex={-1}
          className="rounded-lg border border-error/30 bg-error/5 p-3 text-sm text-error"
        >
          <p className="font-semibold">Please fix the following before submitting:</p>
          <ul className="mt-1 list-inside list-disc">
            {validationMessages.map((message) => (
              <li key={message}>{message}</li>
            ))}
          </ul>
        </div>
      )}

      {submitError && (
        <p role="alert" className="rounded-lg border border-error/30 bg-error/5 p-3 text-sm text-error">
          Hiring requirement could not be submitted: {submitError}
        </p>
      )}

      <div className="flex justify-end">
        <Button type="submit" variant="primary" size="lg" isLoading={isSubmitting}>
          Submit Hiring Requirement
        </Button>
      </div>
    </form>
  )
}
