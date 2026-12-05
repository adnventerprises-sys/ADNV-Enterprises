import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  CheckCircle2,
  FileText,
  IndianRupee,
  MapPin,
  Trash2,
  Upload,
} from 'lucide-react'
import { Badge, Button, Card, Container } from '../../components/ui'
import { getPublicJob, submitJobApplication } from '../../services/publicJobs'
import type { Job } from '../../types/job'

const QUALIFICATION_OPTIONS = [
  'Intermediate',
  'ITI',
  'Diploma',
  'B.Tech',
  'Degree',
  'Postgraduate',
  'Other',
] as const

const ITI_ENGINEERING_TRADES = [
  'Electrician',
  'Fitter',
  'Welder',
  'Turner',
  'Machinist',
  'Mechanic Motor Vehicle',
  'Diesel Mechanic',
  'Plumber',
  'Draughtsman Civil',
  'Electronics Mechanic',
  'Refrigeration and AC Technician',
] as const

const ITI_NON_ENGINEERING_TRADES = [
  'COPA (Computer Operator and Programming Assistant)',
  'Stenography',
  'Dress Making',
  'Fashion Design',
  'Cosmetology',
  'Desktop Publishing',
  'Food Production',
  'Computer Hardware and Networking',
] as const

const DIPLOMA_BRANCHES = [
  'Civil Engineering',
  'Mechanical Engineering',
  'Electrical and Electronics Engineering (EEE)',
  'Electronics and Communication Engineering (ECE)',
  'Computer Science Engineering (CSE)',
  'Automobile Engineering',
  'Chemical Engineering',
  'Biomedical Engineering',
  'Information Technology (IT)',
] as const

type ItiTradeCategory = '' | 'Engineering Trades' | 'Non-Engineering Trades'

const EXPERIENCE_OPTIONS = [
  'Fresher',
  '0–1 Years',
  '1–2 Years',
  '2–5 Years',
  '5+ Years',
] as const

const GENDER_OPTIONS = ['Male', 'Female', 'Other', 'Prefer not to say'] as const

const MAX_RESUME_BYTES = 5 * 1024 * 1024 // 5 MB
const ACCEPTED_EXTENSIONS = ['.pdf', '.docx']

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(reader.error ?? new Error('Resume could not be read.'))
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        reject(new Error('Resume could not be read.'))
        return
      }
      const separator = reader.result.indexOf(',')
      if (separator < 0) {
        reject(new Error('Resume could not be read.'))
        return
      }
      resolve(reader.result.slice(separator + 1))
    }
    reader.readAsDataURL(file)
  })
}

interface ApplicationFormState {
  fullName: string
  email: string
  mobile: string
  dob: string
  gender: string
  currentLocation: string
  qualification: string
  itiTradeCategory: ItiTradeCategory
  specialization: string
  customSpecialization: string
  institution: string
  graduationYear: string
  experienceLevel: string
  totalExperience: string
  previousEmployer: string
  previousRole: string
  skills: string
  coverLetter: string
  consent: boolean
}

const INITIAL_FORM_STATE: ApplicationFormState = {
  fullName: '',
  email: '',
  mobile: '',
  dob: '',
  gender: '',
  currentLocation: '',
  qualification: '',
  itiTradeCategory: '',
  specialization: '',
  customSpecialization: '',
  institution: '',
  graduationYear: '',
  experienceLevel: '',
  totalExperience: '',
  previousEmployer: '',
  previousRole: '',
  skills: '',
  coverLetter: '',
  consent: false,
}

type FormErrors = Partial<Record<keyof ApplicationFormState | 'resume', string>>

export function JobApplication() {
  const { id } = useParams<{ id: string }>()
  const [job, setJob] = useState<Job | null>(null)
  const [isLoadingJob, setIsLoadingJob] = useState(true)
  const [jobError, setJobError] = useState<string | null>(null)

  const [form, setForm] = useState<ApplicationFormState>(INITIAL_FORM_STATE)
  const [resumeFile, setResumeFile] = useState<File | null>(null)
  const [errors, setErrors] = useState<FormErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [applicationId, setApplicationId] = useState<string | null>(null)
  const [emailStatuses, setEmailStatuses] = useState<{
    admin: 'sent' | 'not_configured' | 'failed'
    employer: 'sent' | 'not_configured' | 'failed'
    candidate: 'sent' | 'not_configured' | 'failed'
  }>()
  const [submitError, setSubmitError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!id) {
      setJobError('The job link is invalid.')
      setIsLoadingJob(false)
      return
    }
    const controller = new AbortController()
    setIsLoadingJob(true)
    setJobError(null)
    getPublicJob(id, controller.signal)
      .then(setJob)
      .catch((requestError: unknown) => {
        if (!controller.signal.aborted) {
          setJob(null)
          setJobError(
            requestError instanceof Error
              ? requestError.message
              : 'Job details could not be loaded.',
          )
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoadingJob(false)
      })
    return () => controller.abort()
  }, [id])

  if (isLoadingJob) {
    return (
      <section className="bg-background py-16 sm:py-24">
        <Container>
          <Card hoverable={false} className="mx-auto max-w-xl py-12 text-center">
            <p role="status" className="text-sm text-text-secondary">
              Loading job details…
            </p>
          </Card>
        </Container>
      </section>
    )
  }

  if (!job) {
    return (
      <section className="bg-background py-16 sm:py-24">
        <Container>
          <Card hoverable={false} className="mx-auto max-w-xl py-12 text-center">
            <h1 className="text-2xl font-bold text-primary">Job Not Found</h1>
            <p className="mt-3 text-sm leading-relaxed text-text-secondary">
              {jobError ?? 'The job opportunity may no longer be available.'}
            </p>
            <div className="mt-7">
              <Link to="/jobs">
                <Button variant="primary" size="md">
                  Browse Jobs
                </Button>
              </Link>
            </div>
          </Card>
        </Container>
      </section>
    )
  }

  const updateField = <K extends keyof ApplicationFormState>(
    key: K,
    value: ApplicationFormState[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }))
    }
  }

  const handleResumeChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const lowerName = file.name.toLowerCase()
    const hasValidExt = ACCEPTED_EXTENSIONS.some((ext) => lowerName.endsWith(ext))

    if (!hasValidExt) {
      setResumeFile(null)
      setErrors((prev) => ({
        ...prev,
        resume: 'Only PDF and DOCX files are accepted.',
      }))
      return
    }

    if (file.size === 0 || file.size > MAX_RESUME_BYTES) {
      setResumeFile(null)
      setErrors((prev) => ({
        ...prev,
        resume: 'Resume file must be greater than 0 bytes and no larger than 5 MB.',
      }))
      return
    }

    setResumeFile(file)
    setErrors((prev) => ({ ...prev, resume: undefined }))
  }

  const removeResume = () => {
    setResumeFile(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const validateForm = (): FormErrors => {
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

    if (!form.currentLocation.trim()) {
      nextErrors.currentLocation = 'Current location is required.'
    }

    if (!form.qualification) {
      nextErrors.qualification = 'Highest qualification is required.'
    }

    if (!form.experienceLevel) {
      nextErrors.experienceLevel = 'Experience level is required.'
    }

    if (!form.skills.trim()) {
      nextErrors.skills = 'Please list your relevant skills.'
    }

    if (!resumeFile) {
      nextErrors.resume = 'Please upload your resume in PDF or DOCX format.'
    }

    if (!form.consent) {
      nextErrors.consent = 'You must confirm the declaration before submitting.'
    }

    setErrors(nextErrors)
    return nextErrors
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const validationErrors = validateForm()
    const firstInvalidField = Object.keys(validationErrors)[0] as
      | keyof FormErrors
      | undefined
    if (firstInvalidField) {
      const fieldId = firstInvalidField === 'resume' ? 'resumeUpload' : firstInvalidField
      const field = document.getElementById(fieldId)
      field?.focus({ preventScroll: true })
      const scrollTarget =
        firstInvalidField === 'resume'
          ? document.getElementById('resume-upload-section')
          : field
      scrollTarget?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }
    if (!resumeFile || !id) return
    setIsSubmitting(true)
    setSubmitError(null)
    try {
      const dataBase64 = await readFileAsBase64(resumeFile)
      const resolvedSpecialization = (() => {
        if (form.qualification === 'ITI') {
          const chosenTrade =
            form.specialization === 'Other'
              ? form.customSpecialization.trim()
              : form.specialization.trim()
          if (!chosenTrade) return form.itiTradeCategory || null
          return form.itiTradeCategory
            ? `${form.itiTradeCategory} - ${chosenTrade}`
            : chosenTrade
        }
        if (form.qualification === 'Diploma') {
          const chosenBranch =
            form.specialization === 'Other'
              ? form.customSpecialization.trim()
              : form.specialization.trim()
          return chosenBranch || null
        }
        return form.specialization.trim() || null
      })()

      const result = await submitJobApplication(id, {
        applicantName: form.fullName.trim(),
        applicantEmail: form.email.trim(),
        applicantMobile: form.mobile.trim(),
        currentLocation: form.currentLocation.trim(),
        dateOfBirth: form.dob || null,
        gender: form.gender || null,
        qualification: form.qualification,
        specialization: resolvedSpecialization,
        institution: form.institution.trim() || null,
        graduationYear: form.graduationYear ? Number(form.graduationYear) : null,
        experienceLevel: form.experienceLevel,
        totalExperience: form.totalExperience.trim() || null,
        previousEmployer: form.previousEmployer.trim() || null,
        previousRole: form.previousRole.trim() || null,
        skills: form.skills
          .split(/[,;]+/)
          .map((skill) => skill.trim())
          .filter(Boolean),
        coverLetter: form.coverLetter.trim() || null,
        resume: {
          fileName: resumeFile.name,
          contentType: resumeFile.type,
          dataBase64,
        },
        consentAccepted: true,
      })
      setApplicationId(result.id)
      setEmailStatuses(result.emailNotifications)
      setIsSubmitted(true)
    } catch (requestError) {
      setSubmitError(
        requestError instanceof Error
          ? requestError.message
          : 'Your application could not be submitted. Please try again.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleClearForm = () => {
    if (
      window.confirm(
        'Are you sure you want to clear all entered information from this form?'
      )
    ) {
      setForm(INITIAL_FORM_STATE)
      removeResume()
      setErrors({})
    }
  }

  const inputClass =
    'mt-1.5 h-11 w-full rounded-lg border border-border bg-surface px-3.5 text-sm text-text-dark placeholder:text-text-secondary focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/20'
  const labelClass = 'block text-sm font-medium text-text-dark'

  if (isSubmitted) {
    return (
      <section className="bg-background py-14 sm:py-20">
        <Container>
          <Card hoverable={false} className="mx-auto max-w-2xl p-8 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-success/10 text-success">
              <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
            </div>
            <h1 className="text-2xl font-bold text-primary">
              Application Submitted
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-text-secondary sm:text-base">
              Your application for <strong>{job.title}</strong> has been submitted.
              Your application reference is{' '}
              <strong>{applicationId}</strong>.
            </p>
            <p
              className={`mt-3 text-sm ${
                emailStatuses?.admin === 'sent' &&
                emailStatuses.employer === 'sent' &&
                emailStatuses.candidate === 'sent'
                  ? 'text-text-secondary'
                  : 'text-error'
              }`}
              role={
                emailStatuses?.admin === 'sent' &&
                emailStatuses.employer === 'sent' &&
                emailStatuses.candidate === 'sent'
                  ? 'status'
                  : 'alert'
              }
            >
              {emailStatuses ? (
                <>
                  Admin email: {emailStatuses.admin}; employer email: {emailStatuses.employer};
                  candidate confirmation to {form.email}: {emailStatuses.candidate}. Your
                  application is saved; keep the reference above.
                </>
              ) : (
                'Your application is saved, but email delivery status is unavailable. Keep your application reference.'
              )}
            </p>
            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <Link to="/jobs">
                <Button variant="primary" size="md">
                  Back to Jobs
                </Button>
              </Link>
              <Link to={`/jobs/${job.id}`}>
                <Button variant="outline" size="md">
                  View Job Details
                </Button>
              </Link>
            </div>
          </Card>
        </Container>
      </section>
    )
  }

  const isFresher = form.experienceLevel === 'Fresher'

  return (
    <>
      {/* Header */}
      <section className="border-b border-border bg-surface py-10 sm:py-12">
        <Container>
          <div className="mb-4">
            <Link
              to={`/jobs/${job.id}`}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-secondary hover:text-primary"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back to Job Details</span>
            </Link>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-primary sm:text-3xl">
            Apply for This Opportunity
          </h1>
          <p className="mt-2 text-sm text-text-secondary sm:text-base">
            Complete the application form below to express your interest in this
            position.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-3 rounded-xl border border-border bg-background/70 p-4">
            <span className="font-bold text-primary">{job.title}</span>
            <Badge variant="primary">{job.industry}</Badge>
            <span className="inline-flex items-center gap-1.5 text-sm text-text-secondary">
              <MapPin className="h-4 w-4 text-secondary" aria-hidden="true" />
              {job.location}
            </span>
            {job.salary && (
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-text-dark">
                <IndianRupee className="h-4 w-4 text-secondary" aria-hidden="true" />
                {job.salary}
              </span>
            )}
          </div>
        </Container>
      </section>

      {/* Application Form */}
      <section className="bg-background py-10 sm:py-14">
        <Container>
          <form
            onSubmit={handleSubmit}
            noValidate
            className="mx-auto max-w-4xl space-y-8"
          >
            {/* Personal Information */}
            <Card hoverable={false}>
              <h2 className="border-b border-border pb-3 text-lg font-bold text-primary">
                Personal Information
              </h2>
              <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="fullName" className={labelClass}>
                    Full Name <span className="text-error">*</span>
                  </label>
                  <input
                    id="fullName"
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
                  <label htmlFor="email" className={labelClass}>
                    Email Address <span className="text-error">*</span>
                  </label>
                  <input
                    id="email"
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
                  <label htmlFor="mobile" className={labelClass}>
                    Mobile Number <span className="text-error">*</span>
                  </label>
                  <input
                    id="mobile"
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
                  <label htmlFor="currentLocation" className={labelClass}>
                    Current Location <span className="text-error">*</span>
                  </label>
                  <input
                    id="currentLocation"
                    type="text"
                    value={form.currentLocation}
                    onChange={(e) => updateField('currentLocation', e.target.value)}
                    placeholder="e.g. Kukatpally, Hyderabad"
                    className={inputClass}
                  />
                  {errors.currentLocation && (
                    <p className="mt-1 text-xs text-error">{errors.currentLocation}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="dob" className={labelClass}>
                    Date of Birth
                  </label>
                  <input
                    id="dob"
                    type="date"
                    value={form.dob}
                    onChange={(e) => updateField('dob', e.target.value)}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="gender" className={labelClass}>
                    Gender
                  </label>
                  <select
                    id="gender"
                    value={form.gender}
                    onChange={(e) => updateField('gender', e.target.value)}
                    className={inputClass}
                  >
                    <option value="">Select gender (optional)</option>
                    {GENDER_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </Card>

            {/* Educational Information */}
            <Card hoverable={false}>
              <h2 className="border-b border-border pb-3 text-lg font-bold text-primary">
                Educational Information
              </h2>
              <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="qualification" className={labelClass}>
                    Highest Qualification <span className="text-error">*</span>
                  </label>
                  <select
                    id="qualification"
                    value={form.qualification}
                    onChange={(e) => {
                      const nextQualification = e.target.value
                      setForm((prev) => ({
                        ...prev,
                        qualification: nextQualification,
                        itiTradeCategory: '',
                        specialization: '',
                        customSpecialization: '',
                      }))
                      if (errors.qualification || errors.specialization) {
                        setErrors((prev) => ({
                          ...prev,
                          qualification: undefined,
                          specialization: undefined,
                        }))
                      }
                    }}
                    className={inputClass}
                  >
                    <option value="">Select qualification</option>
                    {QUALIFICATION_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                  {errors.qualification && (
                    <p className="mt-1 text-xs text-error">{errors.qualification}</p>
                  )}
                </div>

                {form.qualification === 'ITI' && (
                  <div>
                    <label htmlFor="itiTradeCategory" className={labelClass}>
                      ITI Trade Category
                    </label>
                    <select
                      id="itiTradeCategory"
                      value={form.itiTradeCategory}
                      onChange={(e) => {
                        const nextCategory = e.target.value as ItiTradeCategory
                        setForm((prev) => {
                          const isEngineeringTrade = (
                            ITI_ENGINEERING_TRADES as readonly string[]
                          ).includes(prev.specialization)
                          const isNonEngineeringTrade = (
                            ITI_NON_ENGINEERING_TRADES as readonly string[]
                          ).includes(prev.specialization)
                          const keepTrade =
                            nextCategory === '' ||
                            prev.specialization === 'Other' ||
                            (nextCategory === 'Engineering Trades' && isEngineeringTrade) ||
                            (nextCategory === 'Non-Engineering Trades' && isNonEngineeringTrade)
                          return {
                            ...prev,
                            itiTradeCategory: nextCategory,
                            specialization: keepTrade ? prev.specialization : '',
                            customSpecialization: keepTrade ? prev.customSpecialization : '',
                          }
                        })
                      }}
                      className={inputClass}
                    >
                      <option value="">All ITI Trades (Engineering &amp; Non-Engineering)</option>
                      <option value="Engineering Trades">Engineering Trades</option>
                      <option value="Non-Engineering Trades">Non-Engineering Trades</option>
                    </select>
                  </div>
                )}

                <div>
                  <label htmlFor="specialization" className={labelClass}>
                    {form.qualification === 'ITI'
                      ? 'ITI Trade / Specialization'
                      : form.qualification === 'Diploma'
                        ? 'Diploma Branch / Specialization'
                        : 'Specialization'}
                  </label>
                  {form.qualification === 'ITI' ? (
                    <select
                      id="specialization"
                      value={form.specialization}
                      onChange={(e) => {
                        const nextTrade = e.target.value
                        const isEngineering = (
                          ITI_ENGINEERING_TRADES as readonly string[]
                        ).includes(nextTrade)
                        const isNonEngineering = (
                          ITI_NON_ENGINEERING_TRADES as readonly string[]
                        ).includes(nextTrade)
                        setForm((prev) => ({
                          ...prev,
                          specialization: nextTrade,
                          customSpecialization:
                            nextTrade === 'Other' ? prev.customSpecialization : '',
                          itiTradeCategory: isEngineering
                            ? 'Engineering Trades'
                            : isNonEngineering
                              ? 'Non-Engineering Trades'
                              : prev.itiTradeCategory,
                        }))
                      }}
                      className={inputClass}
                    >
                      <option value="">Select ITI trade</option>
                      {form.itiTradeCategory !== 'Non-Engineering Trades' && (
                        <optgroup label="Engineering Trades">
                          {ITI_ENGINEERING_TRADES.map((trade) => (
                            <option key={trade} value={trade}>
                              {trade}
                            </option>
                          ))}
                        </optgroup>
                      )}
                      {form.itiTradeCategory !== 'Engineering Trades' && (
                        <optgroup label="Non-Engineering Trades">
                          {ITI_NON_ENGINEERING_TRADES.map((trade) => (
                            <option key={trade} value={trade}>
                              {trade}
                            </option>
                          ))}
                        </optgroup>
                      )}
                      <option value="Other">Other</option>
                    </select>
                  ) : form.qualification === 'Diploma' ? (
                    <select
                      id="specialization"
                      value={form.specialization}
                      onChange={(e) => {
                        const nextBranch = e.target.value
                        setForm((prev) => ({
                          ...prev,
                          specialization: nextBranch,
                          customSpecialization:
                            nextBranch === 'Other' ? prev.customSpecialization : '',
                        }))
                      }}
                      className={inputClass}
                    >
                      <option value="">Select diploma branch</option>
                      {DIPLOMA_BRANCHES.map((branch) => (
                        <option key={branch} value={branch}>
                          {branch}
                        </option>
                      ))}
                      <option value="Other">Other</option>
                    </select>
                  ) : (
                    <input
                      id="specialization"
                      type="text"
                      value={form.specialization}
                      onChange={(e) => updateField('specialization', e.target.value)}
                      placeholder="e.g. Mechanical, Chemistry, Commerce"
                      className={inputClass}
                    />
                  )}
                </div>

                {(form.qualification === 'ITI' || form.qualification === 'Diploma') &&
                  form.specialization === 'Other' && (
                    <div>
                      <label htmlFor="customSpecialization" className={labelClass}>
                        Specify {form.qualification === 'ITI' ? 'Trade' : 'Branch'}
                      </label>
                      <input
                        id="customSpecialization"
                        type="text"
                        value={form.customSpecialization}
                        onChange={(e) =>
                          updateField('customSpecialization', e.target.value)
                        }
                        placeholder={
                          form.qualification === 'ITI'
                            ? 'Enter your ITI trade'
                            : 'Enter your Diploma branch'
                        }
                        className={inputClass}
                      />
                    </div>
                  )}

                <div>
                  <label htmlFor="institution" className={labelClass}>
                    College / Institution Name
                  </label>
                  <input
                    id="institution"
                    type="text"
                    value={form.institution}
                    onChange={(e) => updateField('institution', e.target.value)}
                    placeholder="Enter institution name"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="graduationYear" className={labelClass}>
                    Graduation Year
                  </label>
                  <input
                    id="graduationYear"
                    type="number"
                    min={1980}
                    max={2030}
                    value={form.graduationYear}
                    onChange={(e) => updateField('graduationYear', e.target.value)}
                    placeholder="e.g. 2024"
                    className={inputClass}
                  />
                </div>
              </div>
            </Card>

            {/* Work Experience */}
            <Card hoverable={false}>
              <h2 className="border-b border-border pb-3 text-lg font-bold text-primary">
                Work Experience
              </h2>
              <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="experienceLevel" className={labelClass}>
                    Experience Level <span className="text-error">*</span>
                  </label>
                  <select
                    id="experienceLevel"
                    value={form.experienceLevel}
                    onChange={(e) => updateField('experienceLevel', e.target.value)}
                    className={inputClass}
                  >
                    <option value="">Select experience level</option>
                    {EXPERIENCE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                  {errors.experienceLevel && (
                    <p className="mt-1 text-xs text-error">{errors.experienceLevel}</p>
                  )}
                </div>

                {!isFresher && (
                  <>
                    <div>
                      <label htmlFor="totalExperience" className={labelClass}>
                        Total Experience
                      </label>
                      <input
                        id="totalExperience"
                        type="text"
                        value={form.totalExperience}
                        onChange={(e) => updateField('totalExperience', e.target.value)}
                        placeholder="e.g. 1.5 Years"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label htmlFor="previousEmployer" className={labelClass}>
                        Current / Previous Employer
                      </label>
                      <input
                        id="previousEmployer"
                        type="text"
                        value={form.previousEmployer}
                        onChange={(e) =>
                          updateField('previousEmployer', e.target.value)
                        }
                        placeholder="Enter organization name"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label htmlFor="previousRole" className={labelClass}>
                        Current / Previous Job Role
                      </label>
                      <input
                        id="previousRole"
                        type="text"
                        value={form.previousRole}
                        onChange={(e) => updateField('previousRole', e.target.value)}
                        placeholder="Enter job title"
                        className={inputClass}
                      />
                    </div>
                  </>
                )}

                <div className="sm:col-span-2">
                  <label htmlFor="skills" className={labelClass}>
                    Relevant Skills <span className="text-error">*</span>
                  </label>
                  <input
                    id="skills"
                    type="text"
                    value={form.skills}
                    onChange={(e) => updateField('skills', e.target.value)}
                    placeholder="e.g. Production Support, Documentation, Communication"
                    className={inputClass}
                  />
                  {errors.skills && (
                    <p className="mt-1 text-xs text-error">{errors.skills}</p>
                  )}
                </div>
              </div>
            </Card>

            {/* Resume Upload */}
            <Card hoverable={false}>
              <h2 className="border-b border-border pb-3 text-lg font-bold text-primary">
                Resume Upload <span className="text-error">*</span>
              </h2>
              <p className="mt-2 text-xs text-text-secondary">
                Accepted formats: PDF, DOCX. Maximum file size: 5 MB.
              </p>

              <div id="resume-upload-section" className="mt-4">
                {!resumeFile ? (
                  <label
                    htmlFor="resumeUpload"
                    className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-background/60 p-6 text-center transition-colors hover:border-secondary"
                  >
                    <Upload
                      className="h-8 w-8 text-secondary"
                      aria-hidden="true"
                    />
                    <span className="mt-2 text-sm font-semibold text-primary">
                      Click to select your resume
                    </span>
                    <span className="mt-1 text-xs text-text-secondary">
                      PDF or DOCX up to 5 MB
                    </span>
                    <input
                      ref={fileInputRef}
                      id="resumeUpload"
                      type="file"
                      accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                      onChange={handleResumeChange}
                      className="sr-only"
                    />
                  </label>
                ) : (
                  <div className="flex items-center justify-between rounded-xl border border-border bg-background/60 p-4">
                    <div className="flex items-center gap-3">
                      <FileText
                        className="h-6 w-6 shrink-0 text-secondary"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="text-sm font-semibold text-text-dark">
                          {resumeFile.name}
                        </p>
                        <p className="text-xs text-text-secondary">
                          {(resumeFile.size / (1024 * 1024)).toFixed(2)} MB
                        </p>
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={removeResume}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                      <span>Remove</span>
                    </Button>
                  </div>
                )}

                {errors.resume && (
                  <p className="mt-2 text-xs text-error">{errors.resume}</p>
                )}
              </div>
            </Card>

            {/* Additional Information & Consent */}
            <Card hoverable={false}>
              <h2 className="border-b border-border pb-3 text-lg font-bold text-primary">
                Additional Information
              </h2>

              <div className="mt-5">
                <label htmlFor="coverLetter" className={labelClass}>
                  Cover Letter / Message
                </label>
                <textarea
                  id="coverLetter"
                  rows={4}
                  value={form.coverLetter}
                  onChange={(e) => updateField('coverLetter', e.target.value)}
                  placeholder="Share any additional details relevant to your application (optional)"
                  className="mt-1.5 w-full rounded-lg border border-border bg-surface p-3.5 text-sm text-text-dark placeholder:text-text-secondary focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/20"
                />
              </div>

              <div className="mt-5">
                <label className="flex items-start gap-3 text-sm text-text-dark">
                  <input
                    id="consent"
                    type="checkbox"
                    checked={form.consent}
                    onChange={(e) => updateField('consent', e.target.checked)}
                    className="mt-1 h-4 w-4 rounded border-border text-primary focus:ring-secondary"
                  />
                  <span>
                    I confirm that the information provided in this application is
                    accurate and I agree to be contacted regarding this application.{' '}
                    <span className="text-error">*</span>
                  </span>
                </label>
                {errors.consent && (
                  <p className="mt-1.5 text-xs text-error">{errors.consent}</p>
                )}
              </div>
            </Card>

            {/* Submit & Clear */}
            {Object.keys(errors).length > 0 && (
              <Card hoverable={false}>
                <p role="alert" className="text-sm text-error">
                  Please complete the required fields highlighted above.
                </p>
              </Card>
            )}
            {submitError && (
              <Card hoverable={false}>
                <p role="alert" className="text-sm text-error">{submitError}</p>
              </Card>
            )}
            <div className="flex flex-col-reverse items-center justify-between gap-3 sm:flex-row">
              <Button
                type="button"
                variant="outline"
                size="md"
                onClick={handleClearForm}
                className="w-full sm:w-auto"
              >
                Clear Form
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="lg"
                isLoading={isSubmitting}
                className="w-full sm:w-auto"
              >
                Submit Application
              </Button>
            </div>
          </form>
        </Container>
      </section>
    </>
  )
}
