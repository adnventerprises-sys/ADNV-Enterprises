import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, Eye, X } from 'lucide-react'
import { CreateEmployerModal } from '../../components/admin/CreateEmployerModal'
import { EmployerCombobox } from '../../components/admin/EmployerCombobox'
import { Badge, Button, Card } from '../../components/ui'
import type { AdminEmployerRecord } from '../../services/adminEmployers'
import {
  createAdminJob,
  getAdminJob,
  getAdminJobEmployers,
  updateAdminJob,
  type AdminEmploymentType,
  type AdminJobDetails,
  type AdminJobEmployer,
  type AdminJobFields,
  type AdminJobInput,
  type AdminSalaryType,
  type AdminWorkMode,
} from '../../services/adminJobs'
import { createEmployerJob } from '../../services/employerJobs'

const INDUSTRY_OPTIONS = [
  'Pharmaceutical',
  'Chemical',
  'Manufacturing',
  'BPO',
  'HR & Corporate',
  'Other',
] as const

const EXPERIENCE_LEVELS = [
  'Fresher',
  '0–1 Year',
  '1–3 Years',
  '3–5 Years',
  '5+ Years',
] as const

const EMPLOYMENT_TYPES = [
  'Full-time',
  'Part-time',
  'Contract',
  'Apprenticeship',
  'Temporary',
] as const

const WORK_MODES = ['On-site', 'Hybrid', 'Remote'] as const
const SALARY_TYPES = ['Monthly', 'Annual', 'Negotiable'] as const

const EMPLOYMENT_TYPE_CODES = {
  'Full-time': 'FULL_TIME',
  'Part-time': 'PART_TIME',
  Contract: 'CONTRACT',
  Apprenticeship: 'APPRENTICESHIP',
  Temporary: 'TEMPORARY',
} satisfies Record<(typeof EMPLOYMENT_TYPES)[number], AdminEmploymentType>

const EMPLOYMENT_TYPE_LABELS: Record<
  AdminEmploymentType,
  (typeof EMPLOYMENT_TYPES)[number]
> = {
  FULL_TIME: 'Full-time',
  PART_TIME: 'Part-time',
  CONTRACT: 'Contract',
  APPRENTICESHIP: 'Apprenticeship',
  TEMPORARY: 'Temporary',
}

const WORK_MODE_CODES = {
  'On-site': 'ON_SITE',
  Hybrid: 'HYBRID',
  Remote: 'REMOTE',
} satisfies Record<(typeof WORK_MODES)[number], AdminWorkMode>

const WORK_MODE_LABELS: Record<AdminWorkMode, (typeof WORK_MODES)[number]> = {
  ON_SITE: 'On-site',
  HYBRID: 'Hybrid',
  REMOTE: 'Remote',
}

const SALARY_TYPE_CODES = {
  Monthly: 'MONTHLY',
  Annual: 'ANNUAL',
  Negotiable: 'NEGOTIABLE',
} satisfies Record<(typeof SALARY_TYPES)[number], AdminSalaryType>

const SALARY_TYPE_LABELS: Record<AdminSalaryType, (typeof SALARY_TYPES)[number]> = {
  MONTHLY: 'Monthly',
  ANNUAL: 'Annual',
  NEGOTIABLE: 'Negotiable',
}

interface PostJobState {
  employerProfileId: string
  jobTitle: string
  jobCategory: string
  industry: string
  department: string
  openings: string
  jobDescription: string
  responsibilities: string
  requiredSkills: string
  minQualification: string
  preferredQualification: string
  experienceLevel: string
  minExperience: string
  maxExperience: string
  genderPreference: string
  ageRequirement: string
  employmentType: (typeof EMPLOYMENT_TYPES)[number]
  workMode: (typeof WORK_MODES)[number]
  workLocation: string
  state: string
  city: string
  locality: string
  salaryType: (typeof SALARY_TYPES)[number]
  minSalary: string
  maxSalary: string
  showSalary: boolean
  benefits: string
  workingDays: string
  workingHours: string
  deadline: string
  applicationEmail: string
  contactPerson: string
  contactMobile: string
  instructions: string
}

const INITIAL_STATE: PostJobState = {
  employerProfileId: '',
  jobTitle: '',
  jobCategory: '',
  industry: '',
  department: '',
  openings: '1',
  jobDescription: '',
  responsibilities: '',
  requiredSkills: '',
  minQualification: '',
  preferredQualification: '',
  experienceLevel: '',
  minExperience: '',
  maxExperience: '',
  genderPreference: 'No Preference',
  ageRequirement: '',
  employmentType: 'Full-time',
  workMode: 'On-site',
  workLocation: '',
  state: 'Telangana',
  city: 'Hyderabad',
  locality: '',
  salaryType: 'Monthly',
  minSalary: '',
  maxSalary: '',
  showSalary: true,
  benefits: '',
  workingDays: '',
  workingHours: '',
  deadline: '',
  applicationEmail: '',
  contactPerson: '',
  contactMobile: '',
  instructions: '',
}

function toPostJobState(job: AdminJobDetails): PostJobState {
  return {
    employerProfileId: job.employerProfileId,
    jobTitle: job.title,
    jobCategory: job.jobCategory,
    industry: job.industry,
    department: job.department ?? '',
    openings: String(job.openings),
    jobDescription: job.description,
    responsibilities: job.responsibilities,
    requiredSkills: job.requiredSkills,
    minQualification: job.minQualification,
    preferredQualification: job.preferredQualification ?? '',
    experienceLevel: job.experienceLevel,
    minExperience: job.minExperience === null ? '' : String(job.minExperience),
    maxExperience: job.maxExperience === null ? '' : String(job.maxExperience),
    genderPreference: job.genderPreference,
    ageRequirement: job.ageRequirement ?? '',
    employmentType: EMPLOYMENT_TYPE_LABELS[job.employmentType],
    workMode: WORK_MODE_LABELS[job.workMode],
    workLocation: job.workLocation,
    state: job.state,
    city: job.city,
    locality: job.locality ?? '',
    salaryType: SALARY_TYPE_LABELS[job.salaryType],
    minSalary: job.minSalary === null ? '' : String(job.minSalary),
    maxSalary: job.maxSalary === null ? '' : String(job.maxSalary),
    showSalary: job.showSalary,
    benefits: job.benefits ?? '',
    workingDays: job.workingDays ?? '',
    workingHours: job.workingHours ?? '',
    deadline: job.applicationDeadline,
    applicationEmail: job.applicationEmail ?? '',
    contactPerson: job.contactPerson,
    contactMobile: job.contactMobile,
    instructions: job.instructions ?? '',
  }
}

type FormErrors = Partial<Record<keyof PostJobState, string>>

export function PostJob({ mode = 'employer' }: { mode?: 'employer' | 'admin' }) {
  const isAdminMode = mode === 'admin'
  const { id: editJobId } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [form, setForm] = useState<PostJobState>(INITIAL_STATE)
  const [errors, setErrors] = useState<FormErrors>({})
  const [showPreview, setShowPreview] = useState(false)
  const [statusMessage, setStatusMessage] = useState<string | undefined>(undefined)
  const [requestError, setRequestError] = useState<string | undefined>(undefined)
  const [employers, setEmployers] = useState<AdminJobEmployer[]>([])
  const [employerSearchQuery, setEmployerSearchQuery] = useState('')
  const [employerSearchError, setEmployerSearchError] = useState<string | undefined>(undefined)
  const [isLoadingEmployers, setIsLoadingEmployers] = useState(isAdminMode)
  const [isSearchingEmployers, setIsSearchingEmployers] = useState(false)
  const [createEmployerModalOpen, setCreateEmployerModalOpen] = useState(false)
  const [newEmployerSeedName, setNewEmployerSeedName] = useState('')
  const [isLoadingJob, setIsLoadingJob] = useState(Boolean(editJobId))
  const [isSaving, setIsSaving] = useState(false)

  const todayStr = new Date().toISOString().split('T')[0]

  useEffect(() => {
    if (!isAdminMode) return

    const controller = new AbortController()
    setIsLoadingEmployers(true)
    setEmployerSearchError(undefined)
    setIsLoadingJob(Boolean(editJobId))
    void Promise.all([
      getAdminJobEmployers(controller.signal),
      editJobId
        ? getAdminJob(editJobId, controller.signal)
        : Promise.resolve(undefined),
    ])
      .then(([items, job]) => {
        if (controller.signal.aborted) return
        setEmployers(items)
        if (job) setForm(toPostJobState(job))
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setRequestError(
            error instanceof Error ? error.message : 'Could not load job details.',
          )
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoadingEmployers(false)
          setIsLoadingJob(false)
        }
      })

    return () => controller.abort()
  }, [editJobId, isAdminMode])

  useEffect(() => {
    if (!isAdminMode) return
    const trimmed = employerSearchQuery.trim()
    if (!trimmed) {
      setIsSearchingEmployers(false)
      setEmployerSearchError(undefined)
      return
    }

    const controller = new AbortController()
    const timer = window.setTimeout(() => {
      setIsSearchingEmployers(true)
      setEmployerSearchError(undefined)
      void getAdminJobEmployers(controller.signal, trimmed)
        .then((items) => {
          if (controller.signal.aborted) return
          setEmployers((current) => {
            const merged = new Map(current.map((item) => [item.id, item]))
            items.forEach((item) => merged.set(item.id, item))
            return Array.from(merged.values()).sort((a, b) =>
              a.companyName.localeCompare(b.companyName),
            )
          })
        })
        .catch((error: unknown) => {
          if (!controller.signal.aborted) {
            setEmployerSearchError(
              error instanceof Error
                ? error.message
                : 'Could not search active employers.',
            )
          }
        })
        .finally(() => {
          if (!controller.signal.aborted) setIsSearchingEmployers(false)
        })
    }, 200)

    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [employerSearchQuery, isAdminMode])

  const handleEmployerCreated = (created: AdminEmployerRecord) => {
    const newOption: AdminJobEmployer = {
      id: created.id,
      companyName: created.companyName,
      companyLocation: created.location,
      industry: created.industry || null,
    }
    setEmployers((current) => {
      const merged = new Map(current.map((item) => [item.id, item]))
      merged.set(newOption.id, newOption)
      return Array.from(merged.values()).sort((a, b) =>
        a.companyName.localeCompare(b.companyName),
      )
    })
    updateField('employerProfileId', created.id)
    setEmployerSearchQuery('')
    setCreateEmployerModalOpen(false)
    setStatusMessage(
      `Employer profile "${created.companyName}" created and selected for this job.`,
    )
  }

  const updateField = <K extends keyof PostJobState>(
    key: K,
    value: PostJobState[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    setStatusMessage(undefined)
    setRequestError(undefined)
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }))
    }
  }

  const validate = (): boolean => {
    const nextErrors: FormErrors = {}

    if (isAdminMode && !form.employerProfileId) {
      nextErrors.employerProfileId = 'Please select an active employer.'
    }
    if (!form.jobTitle.trim()) nextErrors.jobTitle = 'Job title is required.'
    if (!form.jobCategory.trim()) nextErrors.jobCategory = 'Job category is required.'
    if (!form.industry) nextErrors.industry = 'Please select an industry.'

    const openingsNum = Number(form.openings)
    if (!form.openings.trim() || !Number.isInteger(openingsNum) || openingsNum <= 0) {
      nextErrors.openings = 'Number of openings must be a positive whole number.'
    }

    if (!form.jobDescription.trim()) {
      nextErrors.jobDescription = 'Job description is required.'
    }
    if (!form.responsibilities.trim()) {
      nextErrors.responsibilities = 'Key responsibilities are required.'
    }
    if (!form.requiredSkills.trim()) {
      nextErrors.requiredSkills = 'Required skills are required.'
    }
    if (!form.minQualification.trim()) {
      nextErrors.minQualification = 'Minimum qualification is required.'
    }
    if (!form.experienceLevel) {
      nextErrors.experienceLevel = 'Experience level is required.'
    }

    if (form.minExperience !== '' && form.maxExperience !== '') {
      if (Number(form.minExperience) > Number(form.maxExperience)) {
        nextErrors.minExperience =
          'Minimum experience cannot exceed maximum experience.'
      }
    }
    if (
      [form.minExperience, form.maxExperience].some(
        (value) => value !== '' && (!Number.isFinite(Number(value)) || Number(value) < 0),
      )
    ) {
      nextErrors.minExperience = 'Experience must be a non-negative number.'
    }

    if (form.salaryType !== 'Negotiable' && form.minSalary && form.maxSalary) {
      if (Number(form.minSalary) > Number(form.maxSalary)) {
        nextErrors.minSalary = 'Minimum salary cannot exceed maximum salary.'
      }
    }
    if (
      form.salaryType !== 'Negotiable' &&
      [form.minSalary, form.maxSalary].some(
        (value) => value !== '' && (!Number.isFinite(Number(value)) || Number(value) < 0),
      )
    ) {
      nextErrors.minSalary = 'Salary must be a non-negative number.'
    }

    if (!form.workLocation.trim()) {
      nextErrors.workLocation = 'Work location is required.'
    }
    if (!form.state.trim()) nextErrors.state = 'State is required.'
    if (!form.city.trim()) nextErrors.city = 'City is required.'

    if (!form.deadline) {
      nextErrors.deadline = 'Application deadline is required.'
    } else if (form.deadline < todayStr) {
      nextErrors.deadline = 'Application deadline must be today or later.'
    }

    if (
      form.applicationEmail.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.applicationEmail.trim())
    ) {
      nextErrors.applicationEmail = 'Please enter a valid email address.'
    }

    if (!form.contactPerson.trim()) {
      nextErrors.contactPerson = 'Contact person is required.'
    }

    if (!form.contactMobile.trim()) {
      nextErrors.contactMobile = 'Contact mobile number is required.'
    } else if (!/^[6-9]\d{9}$/.test(form.contactMobile.trim())) {
      nextErrors.contactMobile =
        'Please enter a valid 10-digit Indian mobile number.'
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const toOptionalNumber = (value: string): number | null =>
    value.trim() ? Number(value) : null
  const toOptionalText = (value: string): string | null =>
    value.trim() || null

  const buildInput = (): Omit<AdminJobFields, 'employerProfileId'> => ({
    title: form.jobTitle.trim(),
    jobCategory: form.jobCategory.trim(),
    industry: form.industry,
    department: toOptionalText(form.department),
    openings: Number(form.openings),
    description: form.jobDescription.trim(),
    responsibilities: form.responsibilities.trim(),
    requiredSkills: form.requiredSkills.trim(),
    minQualification: form.minQualification.trim(),
    preferredQualification: toOptionalText(form.preferredQualification),
    experienceLevel: form.experienceLevel,
    minExperience: toOptionalNumber(form.minExperience),
    maxExperience: toOptionalNumber(form.maxExperience),
    genderPreference: form.genderPreference,
    ageRequirement: toOptionalText(form.ageRequirement),
    employmentType: EMPLOYMENT_TYPE_CODES[form.employmentType],
    workMode: WORK_MODE_CODES[form.workMode],
    workLocation: form.workLocation.trim(),
    state: form.state.trim(),
    city: form.city.trim(),
    locality: toOptionalText(form.locality),
    salaryType: SALARY_TYPE_CODES[form.salaryType],
    minSalary: form.salaryType === 'Negotiable' ? null : toOptionalNumber(form.minSalary),
    maxSalary: form.salaryType === 'Negotiable' ? null : toOptionalNumber(form.maxSalary),
    showSalary: form.showSalary,
    benefits: toOptionalText(form.benefits),
    workingDays: toOptionalText(form.workingDays),
    workingHours: toOptionalText(form.workingHours),
    applicationDeadline: form.deadline,
    applicationEmail: toOptionalText(form.applicationEmail),
    contactPerson: form.contactPerson.trim(),
    contactMobile: form.contactMobile.trim(),
    instructions: toOptionalText(form.instructions),
  })

  const saveJob = async (status: AdminJobInput['status']) => {
    if (!validate()) return
    setIsSaving(true)
    setRequestError(undefined)
    try {
      const input = buildInput()
      if (isAdminMode && editJobId) {
        await updateAdminJob(editJobId, {
          ...input,
          employerProfileId: form.employerProfileId,
        })
      } else if (isAdminMode) {
        await createAdminJob({
          ...input,
          employerProfileId: form.employerProfileId,
          status,
        })
      } else {
        await createEmployerJob({ ...input, status })
      }
      navigate(isAdminMode ? '/admin/jobs' : '/employer/jobs')
    } catch (error) {
      setRequestError(
        error instanceof Error ? error.message : 'The job could not be saved.',
      )
    } finally {
      setIsSaving(false)
    }
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    void saveJob('PENDING_REVIEW')
  }

  const handleSaveDraft = () => {
    void saveJob('DRAFT')
  }

  const handleReset = () => {
    if (window.confirm('Are you sure you want to reset all entered job details?')) {
      setForm(INITIAL_STATE)
      setErrors({})
      setStatusMessage(undefined)
      setRequestError(undefined)
    }
  }

  const salaryDisplay =
    form.salaryType === 'Negotiable'
      ? 'Negotiable'
      : form.minSalary || form.maxSalary
        ? `₹${form.minSalary || '0'} – ₹${form.maxSalary || '0'} (${form.salaryType})`
        : 'Not specified'

  const inputClass =
    'mt-1.5 h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-dark placeholder:text-text-secondary focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/20'
  const labelClass = 'block text-xs font-semibold uppercase tracking-wider text-text-secondary'

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <Link
          to={isAdminMode ? '/admin/jobs' : '/employer/dashboard'}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-secondary hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{isAdminMode ? 'Back to Manage Jobs' : 'Back to Dashboard'}</span>
        </Link>
      </div>

      {/* Header */}
      <Card hoverable={false}>
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-primary">
                {isAdminMode
                  ? editJobId
                    ? 'Edit Job'
                    : 'Add New Job'
                  : 'Post a Job'}
            </h1>
            <p className="mt-1 text-sm text-text-secondary">
              Create a job requirement with role details, qualifications, and
              application settings.
            </p>
          </div>
          <Badge variant="neutral">
            {isAdminMode ? 'Admin Job Management' : 'Employer Job Posting'}
          </Badge>
        </div>
      </Card>

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        {/* 1. Job Basic Information */}
        <Card hoverable={false}>
          <h2 className="border-b border-border pb-3 text-lg font-bold text-primary">
            Job Basic Information
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {isAdminMode && (
              <div className="sm:col-span-2">
                <label htmlFor="pjEmployer" className={labelClass}>
                  Employer / Company <span className="text-error">*</span>
                </label>
                <EmployerCombobox
                  id="pjEmployer"
                  employers={employers}
                  selectedEmployerId={form.employerProfileId}
                  isLoading={isLoadingEmployers || isSearchingEmployers}
                  searchError={employerSearchError}
                  hasError={Boolean(errors.employerProfileId)}
                  onSelect={(employer) =>
                    updateField('employerProfileId', employer?.id ?? '')
                  }
                  onSearchQueryChange={setEmployerSearchQuery}
                  onRequestCreate={(typedCompany) => {
                    setNewEmployerSeedName(typedCompany)
                    setCreateEmployerModalOpen(true)
                  }}
                />
                {errors.employerProfileId && (
                  <p className="mt-1 text-xs text-error">
                    {errors.employerProfileId}
                  </p>
                )}
                {!isLoadingEmployers &&
                  employers.length === 0 &&
                  !requestError && (
                    <p className="mt-1 text-xs text-text-secondary">
                      No active employer profiles were found. Type a company name above
                      to create a new employer profile, or{' '}
                      <Link
                        to="/admin/employers"
                        className="font-semibold text-secondary hover:underline"
                      >
                        manage employer profiles
                      </Link>
                      .
                    </p>
                  )}
              </div>
            )}
            <div>
              <label htmlFor="pjTitle" className={labelClass}>
                Job Title <span className="text-error">*</span>
              </label>
              <input
                id="pjTitle"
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
              <label htmlFor="pjCategory" className={labelClass}>
                Job Category <span className="text-error">*</span>
              </label>
              <input
                id="pjCategory"
                type="text"
                value={form.jobCategory}
                onChange={(e) => updateField('jobCategory', e.target.value)}
                placeholder="e.g. Operations, Quality, HR"
                className={inputClass}
              />
              {errors.jobCategory && (
                <p className="mt-1 text-xs text-error">{errors.jobCategory}</p>
              )}
            </div>

            <div>
              <label htmlFor="pjIndustry" className={labelClass}>
                Industry <span className="text-error">*</span>
              </label>
              <select
                id="pjIndustry"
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
              <label htmlFor="pjDepartment" className={labelClass}>
                Department
              </label>
              <input
                id="pjDepartment"
                type="text"
                value={form.department}
                onChange={(e) => updateField('department', e.target.value)}
                placeholder="e.g. Manufacturing"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="pjOpenings" className={labelClass}>
                Number of Openings <span className="text-error">*</span>
              </label>
              <input
                id="pjOpenings"
                type="number"
                min={1}
                step={1}
                value={form.openings}
                onChange={(e) => updateField('openings', e.target.value)}
                className={inputClass}
              />
              {errors.openings && (
                <p className="mt-1 text-xs text-error">{errors.openings}</p>
              )}
            </div>

            <div>
              <label htmlFor="pjSkills" className={labelClass}>
                Required Skills <span className="text-error">*</span>
              </label>
              <input
                id="pjSkills"
                type="text"
                value={form.requiredSkills}
                onChange={(e) => updateField('requiredSkills', e.target.value)}
                placeholder="e.g. Safety Compliance, Machine Handling"
                className={inputClass}
              />
              {errors.requiredSkills && (
                <p className="mt-1 text-xs text-error">{errors.requiredSkills}</p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="pjDesc" className={labelClass}>
                Job Description <span className="text-error">*</span>
              </label>
              <textarea
                id="pjDesc"
                rows={3}
                value={form.jobDescription}
                onChange={(e) => updateField('jobDescription', e.target.value)}
                placeholder="Describe the role overview"
                className="mt-1.5 w-full rounded-lg border border-border bg-surface p-3 text-sm text-text-dark"
              />
              {errors.jobDescription && (
                <p className="mt-1 text-xs text-error">{errors.jobDescription}</p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="pjResp" className={labelClass}>
                Key Responsibilities <span className="text-error">*</span>
              </label>
              <textarea
                id="pjResp"
                rows={3}
                value={form.responsibilities}
                onChange={(e) => updateField('responsibilities', e.target.value)}
                placeholder="List key day-to-day responsibilities"
                className="mt-1.5 w-full rounded-lg border border-border bg-surface p-3 text-sm text-text-dark"
              />
              {errors.responsibilities && (
                <p className="mt-1 text-xs text-error">{errors.responsibilities}</p>
              )}
            </div>
          </div>
        </Card>

        {/* 2. Job Requirements */}
        <Card hoverable={false}>
          <h2 className="border-b border-border pb-3 text-lg font-bold text-primary">
            Job Requirements
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="pjMinQual" className={labelClass}>
                Minimum Qualification <span className="text-error">*</span>
              </label>
              <input
                id="pjMinQual"
                type="text"
                value={form.minQualification}
                onChange={(e) => updateField('minQualification', e.target.value)}
                placeholder="e.g. ITI / Diploma"
                className={inputClass}
              />
              {errors.minQualification && (
                <p className="mt-1 text-xs text-error">{errors.minQualification}</p>
              )}
            </div>

            <div>
              <label htmlFor="pjPrefQual" className={labelClass}>
                Preferred Qualification
              </label>
              <input
                id="pjPrefQual"
                type="text"
                value={form.preferredQualification}
                onChange={(e) => updateField('preferredQualification', e.target.value)}
                placeholder="Optional"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="pjExpLevel" className={labelClass}>
                Experience Level <span className="text-error">*</span>
              </label>
              <select
                id="pjExpLevel"
                value={form.experienceLevel}
                onChange={(e) => updateField('experienceLevel', e.target.value)}
                className={inputClass}
              >
                <option value="">Select experience level</option>
                {EXPERIENCE_LEVELS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
              {errors.experienceLevel && (
                <p className="mt-1 text-xs text-error">{errors.experienceLevel}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="pjMinExp" className={labelClass}>
                  Min Exp (Yrs)
                </label>
                <input
                  id="pjMinExp"
                  type="number"
                  min={0}
                  value={form.minExperience}
                  onChange={(e) => updateField('minExperience', e.target.value)}
                  placeholder="0"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="pjMaxExp" className={labelClass}>
                  Max Exp (Yrs)
                </label>
                <input
                  id="pjMaxExp"
                  type="number"
                  min={0}
                  value={form.maxExperience}
                  onChange={(e) => updateField('maxExperience', e.target.value)}
                  placeholder="2"
                  className={inputClass}
                />
              </div>
              {errors.minExperience && (
                <p className="col-span-2 mt-1 text-xs text-error">
                  {errors.minExperience}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="pjGender" className={labelClass}>
                Gender Preference (Optional)
              </label>
              <select
                id="pjGender"
                value={form.genderPreference}
                onChange={(e) => updateField('genderPreference', e.target.value)}
                className={inputClass}
              >
                <option value="No Preference">No Preference</option>
                <option value="All Candidates Welcome">All Candidates Welcome</option>
              </select>
            </div>

            <div>
              <label htmlFor="pjAge" className={labelClass}>
                Age Requirement (Optional)
              </label>
              <input
                id="pjAge"
                type="text"
                value={form.ageRequirement}
                onChange={(e) => updateField('ageRequirement', e.target.value)}
                placeholder="Only where legally justified"
                className={inputClass}
              />
            </div>
          </div>
        </Card>

        {/* 3. Employment Details */}
        <Card hoverable={false}>
          <h2 className="border-b border-border pb-3 text-lg font-bold text-primary">
            Employment Details
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label htmlFor="pjEmpType" className={labelClass}>
                Employment Type <span className="text-error">*</span>
              </label>
              <select
                id="pjEmpType"
                value={form.employmentType}
                onChange={(e) => {
                  const value = EMPLOYMENT_TYPES.find((item) => item === e.target.value)
                  if (value) updateField('employmentType', value)
                }}
                className={inputClass}
              >
                {EMPLOYMENT_TYPES.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="pjWorkMode" className={labelClass}>
                Work Mode <span className="text-error">*</span>
              </label>
              <select
                id="pjWorkMode"
                value={form.workMode}
                onChange={(e) => {
                  const value = WORK_MODES.find((item) => item === e.target.value)
                  if (value) updateField('workMode', value)
                }}
                className={inputClass}
              >
                {WORK_MODES.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="pjWorkLoc" className={labelClass}>
                Work Location <span className="text-error">*</span>
              </label>
              <input
                id="pjWorkLoc"
                type="text"
                value={form.workLocation}
                onChange={(e) => updateField('workLocation', e.target.value)}
                placeholder="e.g. Kukatpally"
                className={inputClass}
              />
              {errors.workLocation && (
                <p className="mt-1 text-xs text-error">{errors.workLocation}</p>
              )}
            </div>

            <div>
              <label htmlFor="pjState" className={labelClass}>
                State <span className="text-error">*</span>
              </label>
              <input
                id="pjState"
                type="text"
                value={form.state}
                onChange={(e) => updateField('state', e.target.value)}
                className={inputClass}
              />
              {errors.state && (
                <p className="mt-1 text-xs text-error">{errors.state}</p>
              )}
            </div>

            <div>
              <label htmlFor="pjCity" className={labelClass}>
                City <span className="text-error">*</span>
              </label>
              <input
                id="pjCity"
                type="text"
                value={form.city}
                onChange={(e) => updateField('city', e.target.value)}
                className={inputClass}
              />
              {errors.city && (
                <p className="mt-1 text-xs text-error">{errors.city}</p>
              )}
            </div>

            <div>
              <label htmlFor="pjSalaryType" className={labelClass}>
                Salary Type <span className="text-error">*</span>
              </label>
              <select
                id="pjSalaryType"
                value={form.salaryType}
                onChange={(e) => {
                  const value = SALARY_TYPES.find((item) => item === e.target.value)
                  if (value) updateField('salaryType', value)
                }}
                className={inputClass}
              >
                {SALARY_TYPES.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            {form.salaryType !== 'Negotiable' && (
              <>
                <div>
                  <label htmlFor="pjMinSal" className={labelClass}>
                    Minimum Salary (₹)
                  </label>
                  <input
                    id="pjMinSal"
                    type="number"
                    min={0}
                    value={form.minSalary}
                    onChange={(e) => updateField('minSalary', e.target.value)}
                    placeholder="e.g. 15000"
                    className={inputClass}
                  />
                  {errors.minSalary && (
                    <p className="mt-1 text-xs text-error">{errors.minSalary}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="pjMaxSal" className={labelClass}>
                    Maximum Salary (₹)
                  </label>
                  <input
                    id="pjMaxSal"
                    type="number"
                    min={0}
                    value={form.maxSalary}
                    onChange={(e) => updateField('maxSalary', e.target.value)}
                    placeholder="e.g. 21000"
                    className={inputClass}
                  />
                </div>
              </>
            )}

            <div className="flex items-center pt-6">
              <label className="flex items-center gap-2 text-sm text-text-dark">
                <input
                  type="checkbox"
                  checked={form.showSalary}
                  onChange={(e) => updateField('showSalary', e.target.checked)}
                  className="h-4 w-4 rounded border-border text-primary focus:ring-secondary"
                />
                <span>Show salary to candidates</span>
              </label>
            </div>
          </div>
        </Card>

        {/* 4. Application Settings */}
        <Card hoverable={false}>
          <h2 className="border-b border-border pb-3 text-lg font-bold text-primary">
            Application Settings
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="pjDeadline" className={labelClass}>
                Application Deadline <span className="text-error">*</span>
              </label>
              <input
                id="pjDeadline"
                type="date"
                min={todayStr}
                value={form.deadline}
                onChange={(e) => updateField('deadline', e.target.value)}
                className={inputClass}
              />
              {errors.deadline && (
                <p className="mt-1 text-xs text-error">{errors.deadline}</p>
              )}
            </div>

            <div>
              <label htmlFor="pjAppEmail" className={labelClass}>
                Application Email (Optional)
              </label>
              <input
                id="pjAppEmail"
                type="email"
                value={form.applicationEmail}
                onChange={(e) => updateField('applicationEmail', e.target.value)}
                placeholder="hr@company.com"
                className={inputClass}
              />
              {errors.applicationEmail && (
                <p className="mt-1 text-xs text-error">{errors.applicationEmail}</p>
              )}
            </div>

            <div>
              <label htmlFor="pjContactPerson" className={labelClass}>
                Contact Person <span className="text-error">*</span>
              </label>
              <input
                id="pjContactPerson"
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
              <label htmlFor="pjContactMobile" className={labelClass}>
                Contact Mobile Number <span className="text-error">*</span>
              </label>
              <input
                id="pjContactMobile"
                type="tel"
                maxLength={10}
                value={form.contactMobile}
                onChange={(e) =>
                  updateField('contactMobile', e.target.value.replace(/\D/g, ''))
                }
                placeholder="10-digit Indian mobile number"
                className={inputClass}
              />
              {errors.contactMobile && (
                <p className="mt-1 text-xs text-error">{errors.contactMobile}</p>
              )}
            </div>
          </div>
        </Card>

        {statusMessage && (
          <div className="flex items-center gap-2 rounded-lg border border-success/30 bg-success/5 p-3.5 text-sm text-success">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{statusMessage}</span>
          </div>
        )}
        {requestError && (
          <div
            role="alert"
            className="rounded-lg border border-error/30 bg-error/5 p-3.5 text-sm text-error"
          >
            {requestError}
          </div>
        )}

        {/* Form Actions */}
        {isAdminMode && !isLoadingEmployers && !isLoadingJob && employers.length === 0 && (
          <div
            role="status"
            className="flex flex-col gap-2 rounded-lg border border-accent/30 bg-accent/5 p-3.5 text-sm text-text-dark sm:flex-row sm:items-center sm:justify-between"
          >
            <span>
              Create or select an active employer profile before saving or submitting
              this job.
            </span>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  setNewEmployerSeedName(employerSearchQuery.trim())
                  setCreateEmployerModalOpen(true)
                }}
                className="font-semibold text-secondary hover:underline"
              >
                Add New Employer
              </button>
              <Link
                to="/admin/employers"
                className="font-semibold text-secondary hover:underline"
              >
                Manage employers
              </Link>
            </div>
          </div>
        )}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-3">
            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={() => setShowPreview(true)}
            >
              <Eye className="h-4 w-4" aria-hidden="true" />
              <span>Preview Job</span>
            </Button>
            <Button type="button" variant="outline" size="md" onClick={handleReset}>
              Reset Form
            </Button>
          </div>

          <div className="flex flex-wrap gap-3">
            {!(isAdminMode && editJobId) && (
              <Button
                type="button"
                variant="secondary"
                size="md"
                onClick={handleSaveDraft}
                isLoading={isSaving}
                disabled={isAdminMode && (isLoadingEmployers || isLoadingJob)}
              >
                Save as Draft
              </Button>
            )}
            <Button
              type="submit"
              variant="primary"
              size="md"
              isLoading={isSaving}
              disabled={isAdminMode && (isLoadingEmployers || isLoadingJob)}
            >
              {isAdminMode && editJobId ? 'Save Changes' : 'Submit Job for Review'}
            </Button>
          </div>
        </div>
      </form>

      {/* Job Preview Modal */}
      {showPreview && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="preview-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <Card hoverable={false} className="max-h-[90vh] w-full max-w-2xl overflow-y-auto">
            <div className="flex items-start justify-between border-b border-border pb-3">
              <div>
                <Badge variant="primary" className="mb-2">
                  Job Preview (Demo)
                </Badge>
                <h2 id="preview-modal-title" className="text-xl font-bold text-primary">
                  {form.jobTitle || 'Untitled Job'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowPreview(false)}
                aria-label="Close preview"
                className="rounded-lg p-1 text-text-secondary hover:bg-background"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-sm text-text-dark">
              {isAdminMode && (
                <p>
                  <strong>Company:</strong>{' '}
                  {employers.find((e) => e.id === form.employerProfileId)
                    ?.companyName ?? 'Not selected'}
                </p>
              )}
              <p>
                <strong>Industry:</strong> {form.industry || 'Not specified'}
              </p>
              <p>
                <strong>Location:</strong>{' '}
                {[form.workLocation, form.city, form.state]
                  .filter(Boolean)
                  .join(', ') || 'Not specified'}
              </p>
              <p>
                <strong>Employment Type:</strong> {form.employmentType} ({form.workMode})
              </p>
              <p>
                <strong>Experience:</strong> {form.experienceLevel || 'Not specified'}
              </p>
              <p>
                <strong>Qualification:</strong>{' '}
                {form.minQualification || 'Not specified'}
              </p>
              <p>
                <strong>Salary:</strong>{' '}
                {form.showSalary ? salaryDisplay : 'Hidden from candidates'}
              </p>
              <p>
                <strong>Skills:</strong> {form.requiredSkills || 'Not specified'}
              </p>
              <p>
                <strong>Description:</strong>{' '}
                {form.jobDescription || 'No description entered yet.'}
              </p>
            </div>

            <div className="mt-6 flex justify-end">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowPreview(false)}
              >
                Close Preview
              </Button>
            </div>
          </Card>
        </div>
      )}

      {isAdminMode && (
        <CreateEmployerModal
          isOpen={createEmployerModalOpen}
          initialCompanyName={newEmployerSeedName}
          onClose={() => setCreateEmployerModalOpen(false)}
          onCreated={handleEmployerCreated}
        />
      )}
    </div>
  )
}
