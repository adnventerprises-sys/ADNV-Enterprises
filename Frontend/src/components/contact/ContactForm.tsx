import { useState, type FormEvent } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { Button, Card } from '../ui'
import { enquiryTypeValue, submitPublicEnquiry } from '../../services/enquiries'

const ENQUIRY_TYPES = [
  'Job Seeker',
  'Employer',
  'Recruitment Services',
  'General Enquiry',
] as const

interface ContactFormState {
  fullName: string
  email: string
  mobile: string
  enquiryType: string
  subject: string
  message: string
  consent: boolean
}

const INITIAL_STATE: ContactFormState = {
  fullName: '',
  email: '',
  mobile: '',
  enquiryType: '',
  subject: '',
  message: '',
  consent: false,
}

type FormErrors = Partial<Record<keyof ContactFormState, string>>

export function ContactForm() {
  const [form, setForm] = useState<ContactFormState>(INITIAL_STATE)
  const [errors, setErrors] = useState<FormErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [submittedEnquiryId, setSubmittedEnquiryId] = useState<string>()
  const [submitError, setSubmitError] = useState<string>()

  const updateField = <K extends keyof ContactFormState>(
    key: K,
    value: ContactFormState[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }))
    }
  }

  const validate = (): boolean => {
    const nextErrors: FormErrors = {}

    if (!form.fullName.trim()) {
      nextErrors.fullName = 'Full name is required.'
    }

    if (!form.email.trim()) {
      nextErrors.email = 'Email address is required.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.'
    }

    if (!form.mobile.trim()) {
      nextErrors.mobile = 'Mobile number is required.'
    } else if (!/^[6-9]\d{9}$/.test(form.mobile.trim())) {
      nextErrors.mobile = 'Please enter a valid 10-digit Indian mobile number.'
    }

    if (!form.enquiryType) {
      nextErrors.enquiryType = 'Please select an enquiry type.'
    }

    if (!form.subject.trim()) {
      nextErrors.subject = 'Subject is required.'
    }

    if (!form.message.trim()) {
      nextErrors.message = 'Message is required.'
    } else if (form.message.trim().length < 10) {
      nextErrors.message = 'Message must be at least 10 characters long.'
    }

    if (!form.consent) {
      nextErrors.consent = 'Please confirm the declaration before submitting.'
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!validate()) return

    const type = enquiryTypeValue(form.enquiryType)
    if (!type) {
      setSubmitError('Please select a supported enquiry type.')
      return
    }

    setIsSubmitting(true)
    setSubmitError(undefined)
    try {
      const result = await submitPublicEnquiry({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        mobile: form.mobile.trim(),
        enquiryType: type,
        subject: form.subject.trim(),
        message: form.message.trim(),
        consentAccepted: true,
      })
      setSubmittedEnquiryId(result.id)
      setIsSubmitted(true)
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : 'Your enquiry could not be submitted.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  const inputClass =
    'mt-1.5 h-11 w-full rounded-lg border border-border bg-surface px-3.5 text-sm text-text-dark placeholder:text-text-secondary focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/20'
  const labelClass = 'block text-sm font-medium text-text-dark'

  if (isSubmitted) {
    return (
      <Card hoverable={false} className="p-8 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-success/10 text-success">
          <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
        </div>
        <h3 className="text-xl font-bold text-primary">
          Enquiry Submitted
        </h3>
        <p className="mt-3 text-sm leading-relaxed text-text-secondary sm:text-base">
          Your enquiry has been sent to ADNV Enterprises. Keep this reference for
          your records: <strong>{submittedEnquiryId}</strong>.
        </p>
        <div className="mt-6">
          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={() => {
              setForm(INITIAL_STATE)
              setErrors({})
              setIsSubmitted(false)
              setSubmittedEnquiryId(undefined)
              setSubmitError(undefined)
            }}
          >
            Send Another Enquiry
          </Button>
        </div>
      </Card>
    )
  }

  return (
    <Card hoverable={false}>
      <h2 className="border-b border-border pb-3 text-lg font-bold text-primary">
        Send an Enquiry
      </h2>

      <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-5">
        {submitError && (
          <p role="alert" className="rounded-lg bg-error/10 p-3 text-sm text-error">
            {submitError}
          </p>
        )}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="contactName" className={labelClass}>
              Full Name <span className="text-error">*</span>
            </label>
            <input
              id="contactName"
              type="text"
              value={form.fullName}
              onChange={(e) => updateField('fullName', e.target.value)}
              placeholder="Enter your full name"
              className={inputClass}
            />
            {errors.fullName && (
              <p className="mt-1 text-xs text-error">{errors.fullName}</p>
            )}
          </div>

          <div>
            <label htmlFor="contactEmail" className={labelClass}>
              Email Address <span className="text-error">*</span>
            </label>
            <input
              id="contactEmail"
              type="email"
              value={form.email}
              onChange={(e) => updateField('email', e.target.value)}
              placeholder="you@example.com"
              className={inputClass}
            />
            {errors.email && (
              <p className="mt-1 text-xs text-error">{errors.email}</p>
            )}
          </div>

          <div>
            <label htmlFor="contactMobile" className={labelClass}>
              Mobile Number <span className="text-error">*</span>
            </label>
            <input
              id="contactMobile"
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
            <label htmlFor="enquiryType" className={labelClass}>
              Enquiry Type <span className="text-error">*</span>
            </label>
            <select
              id="enquiryType"
              value={form.enquiryType}
              onChange={(e) => updateField('enquiryType', e.target.value)}
              className={inputClass}
            >
              <option value="">Select enquiry type</option>
              {ENQUIRY_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
            {errors.enquiryType && (
              <p className="mt-1 text-xs text-error">{errors.enquiryType}</p>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="contactSubject" className={labelClass}>
            Subject <span className="text-error">*</span>
          </label>
          <input
            id="contactSubject"
            type="text"
            value={form.subject}
            onChange={(e) => updateField('subject', e.target.value)}
            placeholder="Brief subject of your enquiry"
            className={inputClass}
          />
          {errors.subject && (
            <p className="mt-1 text-xs text-error">{errors.subject}</p>
          )}
        </div>

        <div>
          <label htmlFor="contactMessage" className={labelClass}>
            Message <span className="text-error">*</span>
          </label>
          <textarea
            id="contactMessage"
            rows={4}
            value={form.message}
            onChange={(e) => updateField('message', e.target.value)}
            placeholder="Write your message (minimum 10 characters)"
            className="mt-1.5 w-full rounded-lg border border-border bg-surface p-3.5 text-sm text-text-dark placeholder:text-text-secondary focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/20"
          />
          {errors.message && (
            <p className="mt-1 text-xs text-error">{errors.message}</p>
          )}
        </div>

        <div>
          <label className="flex items-start gap-3 text-sm text-text-dark">
            <input
              type="checkbox"
              checked={form.consent}
              onChange={(e) => updateField('consent', e.target.checked)}
              className="mt-1 h-4 w-4 rounded border-border text-primary focus:ring-secondary"
            />
            <span>
              I confirm that the information provided is accurate and agree to be
              contacted regarding my enquiry. <span className="text-error">*</span>
            </span>
          </label>
          {errors.consent && (
            <p className="mt-1.5 text-xs text-error">{errors.consent}</p>
          )}
        </div>

        <div className="pt-2">
          <Button
            type="submit"
            variant="primary"
            size="lg"
            isLoading={isSubmitting}
            className="w-full sm:w-auto"
          >
            Submit Enquiry
          </Button>
        </div>
      </form>
    </Card>
  )
}
