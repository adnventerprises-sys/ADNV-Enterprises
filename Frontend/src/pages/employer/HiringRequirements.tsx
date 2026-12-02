import { useEffect, useState, type FormEvent } from 'react'
import { CheckCircle2, ClipboardList, Eye, X } from 'lucide-react'
import { Badge, Button, Card } from '../../components/ui'
import {
  createEmployerRequirement,
  getEmployerRequirementContext,
  getEmployerRequirements,
  type EmployerRequirementContext,
  type EmployerRequirementInput,
} from '../../services/employerRequirements'
import type { AdminRequirementRecord } from '../../components/admin/AdminRequirementDetailsModal'

const INDUSTRY_OPTIONS = [
  'Pharmaceutical',
  'Chemical',
  'Manufacturing',
  'BPO',
  'HR & Corporate',
  'Other',
] as const

const EMPLOYMENT_TYPES = [
  'Full-time',
  'Part-time',
  'Contract',
  'Apprenticeship',
] as const

const WORK_MODES = ['On-site', 'Hybrid', 'Remote'] as const
const EXPERIENCE_LEVELS = ['Fresher', '0–1 Year', '1–3 Years', '3–5 Years', '5+ Years'] as const
const SALARY_TYPES = ['Monthly', 'Annual', 'Negotiable'] as const
const PRIORITIES = ['Normal', 'Urgent'] as const

interface RequirementState {
  companyName: string
  contactPerson: string
  designation: string
  officialEmail: string
  mobile: string
  companyLocation: string
  jobTitle: string
  industry: string
  department: string
  openings: string
  employmentType: string
  jobLocation: string
  workMode: string
  minQualification: string
  preferredQualification: string
  experienceLevel: string
  minExperience: string
  maxExperience: string
  requiredSkills: string
  preferredSkills: string
  responsibilities: string
  minSalary: string
  maxSalary: string
  salaryType: string
  benefits: string
  expectedJoiningDate: string
  priority: string
  requirementDescription: string
  additionalMessage: string
  consent: boolean
}

const INITIAL_STATE: RequirementState = {
  companyName: '',
  contactPerson: '',
  designation: '',
  officialEmail: '',
  mobile: '',
  companyLocation: '',
  jobTitle: '',
  industry: '',
  department: '',
  openings: '1',
  employmentType: 'Full-time',
  jobLocation: '',
  workMode: 'On-site',
  minQualification: '',
  preferredQualification: '',
  experienceLevel: '',
  minExperience: '',
  maxExperience: '',
  requiredSkills: '',
  preferredSkills: '',
  responsibilities: '',
  minSalary: '',
  maxSalary: '',
  salaryType: 'Monthly',
  benefits: '',
  expectedJoiningDate: '',
  priority: 'Normal',
  requirementDescription: '',
  additionalMessage: '',
  consent: false,
}

type FormErrors = Partial<Record<keyof RequirementState, string>>

export function HiringRequirements() {
  const [form, setForm] = useState<RequirementState>(INITIAL_STATE)
  const [errors, setErrors] = useState<FormErrors>({})
  const [showPreview, setShowPreview] = useState(false)
  const [statusMessage, setStatusMessage] = useState<string | undefined>(undefined)
  const [requestError, setRequestError] = useState<string | undefined>(undefined)
  const [employerContext, setEmployerContext] =
    useState<EmployerRequirementContext | null>(null)
  const [requirements, setRequirements] = useState<AdminRequirementRecord[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    void Promise.all([
      getEmployerRequirementContext(controller.signal),
      getEmployerRequirements(controller.signal),
    ])
      .then(([context, records]) => {
        if (controller.signal.aborted) return
        setEmployerContext(context)
        setRequirements(records)
        setForm((current) => ({
          ...current,
          companyName: context.companyName,
          contactPerson: context.contactPerson,
          designation: context.designation ?? '',
          officialEmail: context.officialEmail,
          mobile: context.mobile,
          companyLocation: context.companyLocation,
        }))

        const draftKey = `adnv.employer.requirements.draft.${context.employerProfileId}`
        const storedDraft = sessionStorage.getItem(draftKey)
        if (storedDraft) {
          try {
            const draft = JSON.parse(storedDraft) as Partial<RequirementState>
            setForm((current) => ({
              ...current,
              ...draft,
              companyName: context.companyName,
              contactPerson: context.contactPerson,
              designation: context.designation ?? '',
              officialEmail: context.officialEmail,
              mobile: context.mobile,
              companyLocation: context.companyLocation,
              consent: false,
            }))
            setStatusMessage('Your saved draft was restored for this browser session.')
          } catch {
            sessionStorage.removeItem(draftKey)
          }
        }
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setRequestError(
            error instanceof Error
              ? error.message
              : 'Your employer profile and requirements could not be loaded.',
          )
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false)
      })
    return () => controller.abort()
  }, [])

  const todayStr = new Date().toISOString().split('T')[0]

  const updateField = <K extends keyof RequirementState>(
    key: K,
    value: RequirementState[K]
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

    if (!form.companyName.trim()) nextErrors.companyName = 'Company name is required.'
    if (!form.contactPerson.trim()) {
      nextErrors.contactPerson = 'Contact person is required.'
    }
    if (!form.officialEmail.trim()) {
      nextErrors.officialEmail = 'Official email is required.'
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

    if (!form.jobTitle.trim()) nextErrors.jobTitle = 'Job title is required.'
    if (!form.industry) nextErrors.industry = 'Please select an industry.'
    const openingsNum = Number(form.openings)
    if (!form.openings.trim() || !Number.isInteger(openingsNum) || openingsNum <= 0) {
      nextErrors.openings = 'Openings must be a positive whole number.'
    }
    if (!form.jobLocation.trim()) {
      nextErrors.jobLocation = 'Job location is required.'
    }

    if (!form.minQualification.trim()) {
      nextErrors.minQualification = 'Minimum qualification is required.'
    }
    if (!form.experienceLevel) {
      nextErrors.experienceLevel = 'Experience level is required.'
    }
    if (
      form.minExperience !== '' &&
      form.maxExperience !== '' &&
      Number(form.minExperience) > Number(form.maxExperience)
    ) {
      nextErrors.minExperience =
        'Minimum experience cannot exceed maximum experience.'
    }
    if (!form.requiredSkills.trim()) {
      nextErrors.requiredSkills = 'Required skills are required.'
    }
    if (!form.responsibilities.trim()) {
      nextErrors.responsibilities = 'Job responsibilities are required.'
    }

    if (
      form.salaryType !== 'Negotiable' &&
      form.minSalary &&
      form.maxSalary &&
      Number(form.minSalary) > Number(form.maxSalary)
    ) {
      nextErrors.minSalary = 'Minimum salary cannot exceed maximum salary.'
    }

    if (form.expectedJoiningDate && form.expectedJoiningDate < todayStr) {
      nextErrors.expectedJoiningDate =
        'Expected joining date must be today or later.'
    }

    if (!form.consent) {
      nextErrors.consent = 'Please confirm authorization before submitting.'
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!validate() || !employerContext) return
    setIsSubmitting(true)
    setRequestError(undefined)
    try {
      const input: EmployerRequirementInput = {
        jobTitle: form.jobTitle.trim(),
        industry: form.industry,
        department: form.department.trim() || null,
        openings: Number(form.openings),
        employmentType: {
          'Full-time': 'FULL_TIME',
          'Part-time': 'PART_TIME',
          Contract: 'CONTRACT',
          Apprenticeship: 'APPRENTICESHIP',
        }[form.employmentType] as EmployerRequirementInput['employmentType'],
        jobLocation: form.jobLocation.trim(),
        workMode: {
          'On-site': 'ON_SITE',
          Hybrid: 'HYBRID',
          Remote: 'REMOTE',
        }[form.workMode] as EmployerRequirementInput['workMode'],
        minQualification: form.minQualification.trim(),
        preferredQualification: form.preferredQualification.trim() || null,
        experienceLevel: form.experienceLevel,
        minExperience: form.minExperience ? Number(form.minExperience) : null,
        maxExperience: form.maxExperience ? Number(form.maxExperience) : null,
        requiredSkills: form.requiredSkills.trim(),
        preferredSkills: form.preferredSkills.trim() || null,
        responsibilities: form.responsibilities.trim(),
        minSalary: form.minSalary ? Number(form.minSalary) : null,
        maxSalary: form.maxSalary ? Number(form.maxSalary) : null,
        salaryType: {
          Monthly: 'MONTHLY',
          Annual: 'ANNUAL',
          Negotiable: 'NEGOTIABLE',
        }[form.salaryType] as EmployerRequirementInput['salaryType'],
        benefits: form.benefits.trim() || null,
        expectedJoiningDate: form.expectedJoiningDate || null,
        priority: form.priority === 'Urgent' ? 'URGENT' : 'NORMAL',
        requirementDescription: form.requirementDescription.trim() || null,
        additionalMessage: form.additionalMessage.trim() || null,
        consentAccepted: true,
      }
      await createEmployerRequirement(input)
      sessionStorage.removeItem(
        `adnv.employer.requirements.draft.${employerContext.employerProfileId}`,
      )
      setRequirements(await getEmployerRequirements())
      setForm((current) => ({
        ...INITIAL_STATE,
        companyName: current.companyName,
        contactPerson: current.contactPerson,
        designation: current.designation,
        officialEmail: current.officialEmail,
        mobile: current.mobile,
        companyLocation: current.companyLocation,
      }))
      setErrors({})
      setStatusMessage('Hiring requirement submitted. You can track its status below.')
    } catch (error) {
      setRequestError(
        error instanceof Error
          ? error.message
          : 'Your hiring requirement could not be submitted.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleSaveDraft = () => {
    if (!employerContext) return
    try {
      const draft = {
        jobTitle: form.jobTitle,
        industry: form.industry,
        department: form.department,
        openings: form.openings,
        employmentType: form.employmentType,
        jobLocation: form.jobLocation,
        workMode: form.workMode,
        minQualification: form.minQualification,
        preferredQualification: form.preferredQualification,
        experienceLevel: form.experienceLevel,
        minExperience: form.minExperience,
        maxExperience: form.maxExperience,
        requiredSkills: form.requiredSkills,
        preferredSkills: form.preferredSkills,
        responsibilities: form.responsibilities,
        minSalary: form.minSalary,
        maxSalary: form.maxSalary,
        salaryType: form.salaryType,
        benefits: form.benefits,
        expectedJoiningDate: form.expectedJoiningDate,
        priority: form.priority,
        requirementDescription: form.requirementDescription,
        additionalMessage: form.additionalMessage,
      }
      sessionStorage.setItem(
        `adnv.employer.requirements.draft.${employerContext.employerProfileId}`,
        JSON.stringify(draft),
      )
      setStatusMessage('Draft saved in this browser session.')
      setRequestError(undefined)
    } catch (error) {
      setRequestError(
        error instanceof Error ? error.message : 'The draft could not be saved.',
      )
    }
  }

  const handleReset = () => {
    if (window.confirm('Are you sure you want to reset all requirement fields?')) {
      if (employerContext) {
        sessionStorage.removeItem(
          `adnv.employer.requirements.draft.${employerContext.employerProfileId}`,
        )
        setForm({
          ...INITIAL_STATE,
          companyName: employerContext.companyName,
          contactPerson: employerContext.contactPerson,
          designation: employerContext.designation ?? '',
          officialEmail: employerContext.officialEmail,
          mobile: employerContext.mobile,
          companyLocation: employerContext.companyLocation,
        })
      }
      setErrors({})
      setStatusMessage(undefined)
      setRequestError(undefined)
    }
  }

  const scrollToForm = () => {
    document.getElementById('req-form')?.scrollIntoView({ behavior: 'smooth' })
  }

  const inputClass =
    'mt-1.5 h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-dark placeholder:text-text-secondary focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/20'
  const labelClass = 'block text-xs font-semibold uppercase tracking-wider text-text-secondary'

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Page Header */}
      <Card hoverable={false}>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-primary">Hiring Requirements</h1>
            <p className="mt-1 text-sm text-text-secondary">
              Share your recruitment needs with the ADNV Enterprises team.
            </p>
          </div>
          <Button type="button" variant="primary" size="md" onClick={scrollToForm}>
            Submit New Requirement
          </Button>
        </div>
        <p className="mt-3 text-xs font-medium text-text-secondary">
          Your company details are filled from your verified employer account. Submitted
          requirements are sent to ADNV for review.
        </p>
      </Card>

      {isLoading && (
        <Card hoverable={false}>
          <p role="status" className="text-sm text-text-secondary">
            Loading employer profile and requirements...
          </p>
        </Card>
      )}
      {requestError && (
        <Card hoverable={false}>
          <p role="alert" className="text-sm text-error">{requestError}</p>
        </Card>
      )}

      {/* Requirement Form */}
      <form id="req-form" onSubmit={handleSubmit} noValidate className="space-y-6">
        {/* A. Company Information */}
        <Card hoverable={false}>
          <h2 className="border-b border-border pb-3 text-lg font-bold text-primary">
            A. Company Information
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="reqCompName" className={labelClass}>
                Company Name <span className="text-error">*</span>
              </label>
              <input
                id="reqCompName"
                type="text"
                value={form.companyName}
                readOnly
                className={inputClass}
              />
              {errors.companyName && (
                <p className="mt-1 text-xs text-error">{errors.companyName}</p>
              )}
            </div>
            <div>
              <label htmlFor="reqContact" className={labelClass}>
                Contact Person <span className="text-error">*</span>
              </label>
              <input
                id="reqContact"
                type="text"
                value={form.contactPerson}
                readOnly
                className={inputClass}
              />
              {errors.contactPerson && (
                <p className="mt-1 text-xs text-error">{errors.contactPerson}</p>
              )}
            </div>
            <div>
              <label htmlFor="reqDesig" className={labelClass}>
                Designation
              </label>
              <input
                id="reqDesig"
                type="text"
                value={form.designation}
                readOnly
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="reqEmail" className={labelClass}>
                Official Email <span className="text-error">*</span>
              </label>
              <input
                id="reqEmail"
                type="email"
                value={form.officialEmail}
                readOnly
                className={inputClass}
              />
              {errors.officialEmail && (
                <p className="mt-1 text-xs text-error">{errors.officialEmail}</p>
              )}
            </div>
            <div>
              <label htmlFor="reqMobile" className={labelClass}>
                Mobile Number <span className="text-error">*</span>
              </label>
              <input
                id="reqMobile"
                type="tel"
                maxLength={10}
                value={form.mobile}
                readOnly
                className={inputClass}
              />
              {errors.mobile && (
                <p className="mt-1 text-xs text-error">{errors.mobile}</p>
              )}
            </div>
            <div>
              <label htmlFor="reqCompLoc" className={labelClass}>
                Company Location <span className="text-error">*</span>
              </label>
              <input
                id="reqCompLoc"
                type="text"
                value={form.companyLocation}
                readOnly
                className={inputClass}
              />
              {errors.companyLocation && (
                <p className="mt-1 text-xs text-error">{errors.companyLocation}</p>
              )}
            </div>
          </div>
        </Card>

        {/* B. Job Information */}
        <Card hoverable={false}>
          <h2 className="border-b border-border pb-3 text-lg font-bold text-primary">
            B. Job Information
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label htmlFor="reqJobTitle" className={labelClass}>
                Job Title <span className="text-error">*</span>
              </label>
              <input
                id="reqJobTitle"
                type="text"
                value={form.jobTitle}
                onChange={(e) => updateField('jobTitle', e.target.value)}
                className={inputClass}
              />
              {errors.jobTitle && (
                <p className="mt-1 text-xs text-error">{errors.jobTitle}</p>
              )}
            </div>
            <div>
              <label htmlFor="reqIndustry" className={labelClass}>
                Industry <span className="text-error">*</span>
              </label>
              <select
                id="reqIndustry"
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
              <label htmlFor="reqDept" className={labelClass}>
                Department
              </label>
              <input
                id="reqDept"
                type="text"
                value={form.department}
                onChange={(e) => updateField('department', e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="reqOpenings" className={labelClass}>
                Number of Openings <span className="text-error">*</span>
              </label>
              <input
                id="reqOpenings"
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
              <label htmlFor="reqEmpType" className={labelClass}>
                Employment Type
              </label>
              <select
                id="reqEmpType"
                value={form.employmentType}
                onChange={(e) => updateField('employmentType', e.target.value)}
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
              <label htmlFor="reqJobLoc" className={labelClass}>
                Job Location <span className="text-error">*</span>
              </label>
              <input
                id="reqJobLoc"
                type="text"
                value={form.jobLocation}
                onChange={(e) => updateField('jobLocation', e.target.value)}
                className={inputClass}
              />
              {errors.jobLocation && (
                <p className="mt-1 text-xs text-error">{errors.jobLocation}</p>
              )}
            </div>
            <div>
              <label htmlFor="reqWorkMode" className={labelClass}>
                Work Mode
              </label>
              <select
                id="reqWorkMode"
                value={form.workMode}
                onChange={(e) => updateField('workMode', e.target.value)}
                className={inputClass}
              >
                {WORK_MODES.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </Card>

        {/* C. Candidate Requirements */}
        <Card hoverable={false}>
          <h2 className="border-b border-border pb-3 text-lg font-bold text-primary">
            C. Candidate Requirements
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="reqMinQual" className={labelClass}>
                Minimum Qualification <span className="text-error">*</span>
              </label>
              <input
                id="reqMinQual"
                type="text"
                value={form.minQualification}
                onChange={(e) => updateField('minQualification', e.target.value)}
                className={inputClass}
              />
              {errors.minQualification && (
                <p className="mt-1 text-xs text-error">{errors.minQualification}</p>
              )}
            </div>
            <div>
              <label htmlFor="reqPrefQual" className={labelClass}>
                Preferred Qualification
              </label>
              <input
                id="reqPrefQual"
                type="text"
                value={form.preferredQualification}
                onChange={(e) => updateField('preferredQualification', e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="reqExpLevel" className={labelClass}>
                Experience Level <span className="text-error">*</span>
              </label>
              <select
                id="reqExpLevel"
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
                <label htmlFor="reqMinExp" className={labelClass}>
                  Min Exp (Yrs)
                </label>
                <input
                  id="reqMinExp"
                  type="number"
                  min={0}
                  value={form.minExperience}
                  onChange={(e) => updateField('minExperience', e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="reqMaxExp" className={labelClass}>
                  Max Exp (Yrs)
                </label>
                <input
                  id="reqMaxExp"
                  type="number"
                  min={0}
                  value={form.maxExperience}
                  onChange={(e) => updateField('maxExperience', e.target.value)}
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
              <label htmlFor="reqSkills" className={labelClass}>
                Required Skills <span className="text-error">*</span>
              </label>
              <input
                id="reqSkills"
                type="text"
                value={form.requiredSkills}
                onChange={(e) => updateField('requiredSkills', e.target.value)}
                className={inputClass}
              />
              {errors.requiredSkills && (
                <p className="mt-1 text-xs text-error">{errors.requiredSkills}</p>
              )}
            </div>
            <div>
              <label htmlFor="reqPrefSkills" className={labelClass}>
                Preferred Skills
              </label>
              <input
                id="reqPrefSkills"
                type="text"
                value={form.preferredSkills}
                onChange={(e) => updateField('preferredSkills', e.target.value)}
                className={inputClass}
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="reqResp" className={labelClass}>
                Job Responsibilities <span className="text-error">*</span>
              </label>
              <textarea
                id="reqResp"
                rows={3}
                value={form.responsibilities}
                onChange={(e) => updateField('responsibilities', e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-border bg-surface p-3 text-sm text-text-dark"
              />
              {errors.responsibilities && (
                <p className="mt-1 text-xs text-error">{errors.responsibilities}</p>
              )}
            </div>
          </div>
        </Card>

        {/* D. Salary and Benefits */}
        <Card hoverable={false}>
          <h2 className="border-b border-border pb-3 text-lg font-bold text-primary">
            D. Salary and Benefits
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="reqSalType" className={labelClass}>
                Salary Type
              </label>
              <select
                id="reqSalType"
                value={form.salaryType}
                onChange={(e) => updateField('salaryType', e.target.value)}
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
                  <label htmlFor="reqMinSal" className={labelClass}>
                    Minimum Salary (₹)
                  </label>
                  <input
                    id="reqMinSal"
                    type="number"
                    min={0}
                    value={form.minSalary}
                    onChange={(e) => updateField('minSalary', e.target.value)}
                    className={inputClass}
                  />
                  {errors.minSalary && (
                    <p className="mt-1 text-xs text-error">{errors.minSalary}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="reqMaxSal" className={labelClass}>
                    Maximum Salary (₹)
                  </label>
                  <input
                    id="reqMaxSal"
                    type="number"
                    min={0}
                    value={form.maxSalary}
                    onChange={(e) => updateField('maxSalary', e.target.value)}
                    className={inputClass}
                  />
                </div>
              </>
            )}
            <div className="sm:col-span-3">
              <label htmlFor="reqBenefits" className={labelClass}>
                Additional Benefits
              </label>
              <input
                id="reqBenefits"
                type="text"
                value={form.benefits}
                onChange={(e) => updateField('benefits', e.target.value)}
                className={inputClass}
              />
            </div>
          </div>
        </Card>

        {/* E. Additional Information */}
        <Card hoverable={false}>
          <h2 className="border-b border-border pb-3 text-lg font-bold text-primary">
            E. Additional Information
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="reqJoinDate" className={labelClass}>
                Expected Joining Date
              </label>
              <input
                id="reqJoinDate"
                type="date"
                min={todayStr}
                value={form.expectedJoiningDate}
                onChange={(e) => updateField('expectedJoiningDate', e.target.value)}
                className={inputClass}
              />
              {errors.expectedJoiningDate && (
                <p className="mt-1 text-xs text-error">
                  {errors.expectedJoiningDate}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="reqPriority" className={labelClass}>
                Hiring Priority
              </label>
              <select
                id="reqPriority"
                value={form.priority}
                onChange={(e) => updateField('priority', e.target.value)}
                className={inputClass}
              >
                {PRIORITIES.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="reqDesc" className={labelClass}>
                Requirement Description
              </label>
              <textarea
                id="reqDesc"
                rows={2}
                value={form.requirementDescription}
                onChange={(e) =>
                  updateField('requirementDescription', e.target.value)
                }
                className="mt-1.5 w-full rounded-lg border border-border bg-surface p-3 text-sm text-text-dark"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="reqMsg" className={labelClass}>
                Additional Message
              </label>
              <textarea
                id="reqMsg"
                rows={2}
                value={form.additionalMessage}
                onChange={(e) => updateField('additionalMessage', e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-border bg-surface p-3 text-sm text-text-dark"
              />
            </div>
          </div>

          <div className="mt-5 border-t border-border pt-4">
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
              <p className="mt-1 text-xs text-error">{errors.consent}</p>
            )}
          </div>
        </Card>

        {statusMessage && (
          <div role="status" className="flex items-center gap-2 rounded-lg border border-success/30 bg-success/5 p-3.5 text-sm text-success">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{statusMessage}</span>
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
              <span>Preview Requirement</span>
            </Button>
            <Button type="button" variant="outline" size="md" onClick={handleReset}>
              Reset Form
            </Button>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={handleSaveDraft}
              disabled={isLoading || !employerContext}
            >
              Save as Draft
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="md"
              isLoading={isSubmitting}
              disabled={isLoading || !employerContext}
            >
              {isSubmitting ? 'Submitting...' : 'Submit Requirement'}
            </Button>
          </div>
        </div>
      </form>

      {/* My Hiring Requirements Section */}
      <Card hoverable={false} className="space-y-4">
        <h2 className="text-lg font-bold text-primary">My Hiring Requirements</h2>
        {requirements.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-border text-xs uppercase text-text-secondary">
                <tr>
                  <th className="px-3 py-3">Job Title</th>
                  <th className="px-3 py-3">Openings</th>
                  <th className="px-3 py-3">Submitted</th>
                  <th className="px-3 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {requirements.map((requirement) => (
                  <tr key={requirement.id}>
                    <td className="px-3 py-3 font-semibold text-primary">
                      {requirement.jobTitle}
                    </td>
                    <td className="px-3 py-3">{requirement.openings}</td>
                    <td className="px-3 py-3">
                      {new Date(requirement.submissionDate).toLocaleDateString('en-IN')}
                    </td>
                    <td className="px-3 py-3">
                      <Badge variant="neutral">{requirement.status}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
        <div className="py-10 text-center">
          <ClipboardList
            className="mx-auto h-10 w-10 text-text-secondary"
            aria-hidden="true"
          />
          <h3 className="mt-3 text-base font-bold text-primary">
            No Hiring Requirements Available
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-text-secondary">
            Your submitted requirements and their review status will appear here.
          </p>
        </div>
        )}
      </Card>

      {/* Preview Modal */}
      {showPreview && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="req-preview-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <Card hoverable={false} className="max-h-[90vh] w-full max-w-2xl overflow-y-auto">
            <div className="flex items-start justify-between border-b border-border pb-3">
              <div>
                <Badge variant="primary" className="mb-2">
                  Requirement Preview
                </Badge>
                <h2 id="req-preview-title" className="text-xl font-bold text-primary">
                  {form.jobTitle || 'Untitled Requirement'}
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
            <div className="mt-4 space-y-2.5 text-sm text-text-dark">
              <p>
                <strong>Company:</strong> {form.companyName || 'Not specified'}
              </p>
              <p>
                <strong>Industry:</strong> {form.industry || 'Not specified'}
              </p>
              <p>
                <strong>Openings:</strong> {form.openings}
              </p>
              <p>
                <strong>Location:</strong> {form.jobLocation || 'Not specified'} (
                {form.workMode})
              </p>
              <p>
                <strong>Experience:</strong> {form.experienceLevel || 'Not specified'}
              </p>
              <p>
                <strong>Priority:</strong> {form.priority}
              </p>
            </div>
            <div className="mt-6 flex justify-end">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowPreview(false)}
              >
                Close
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}
