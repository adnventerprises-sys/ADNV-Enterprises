import { useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { CheckCircle2 } from 'lucide-react'
import { AuthInput } from '../../components/auth/AuthInput'
import { AuthLayout } from '../../components/auth/AuthLayout'
import { Button } from '../../components/ui'
import { registerCandidate } from '../../services/publicCandidates'
import { registerEmployer } from '../../services/publicEmployers'

type AccountType = 'candidate' | 'employer'

interface RegisterState {
  fullName: string
  companyName: string
  contactPerson: string
  email: string
  mobile: string
  password: string
  confirmPassword: string
  qualification: string
  experienceType: 'FRESHER' | 'EXPERIENCED'
  location: string
  terms: boolean
}

const INITIAL_STATE: RegisterState = {
  fullName: '',
  companyName: '',
  contactPerson: '',
  email: '',
  mobile: '',
  password: '',
  confirmPassword: '',
  qualification: '',
  experienceType: 'FRESHER',
  location: '',
  terms: false,
}

type RegisterErrors = Partial<Record<keyof RegisterState, string>>

function getPasswordStrength(password: string): 'Weak' | 'Medium' | 'Strong' | null {
  if (!password) return null
  let score = 0
  if (password.length >= 8) score += 1
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1
  if (/\d/.test(password)) score += 1
  if (/[^A-Za-z0-9]/.test(password)) score += 1

  if (score <= 1) return 'Weak'
  if (score <= 3) return 'Medium'
  return 'Strong'
}

export function Register() {
  const [searchParams] = useSearchParams()
  const [accountType, setAccountType] = useState<AccountType>(
    searchParams.get('account') === 'employer' ? 'employer' : 'candidate',
  )
  const [form, setForm] = useState<RegisterState>(INITIAL_STATE)
  const [errors, setErrors] = useState<RegisterErrors>({})
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [requestError, setRequestError] = useState<string>()

  const updateField = <K extends keyof RegisterState>(
    key: K,
    value: RegisterState[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }))
    }
  }

  const validate = (): boolean => {
    const nextErrors: RegisterErrors = {}

    if (accountType === 'candidate') {
      if (!form.fullName.trim()) nextErrors.fullName = 'Full name is required.'
      if (!form.qualification.trim()) {
        nextErrors.qualification = 'Highest qualification is required.'
      }
    } else {
      if (!form.companyName.trim()) {
        nextErrors.companyName = 'Company name is required.'
      }
      if (!form.contactPerson.trim()) {
        nextErrors.contactPerson = 'Contact person name is required.'
      }
    }

    if (!form.email.trim()) {
      nextErrors.email =
        accountType === 'candidate'
          ? 'Email address is required.'
          : 'Official email address is required.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.'
    }

    if (!form.mobile.trim()) {
      nextErrors.mobile = 'Mobile number is required.'
    } else if (!/^[6-9]\d{9}$/.test(form.mobile.trim())) {
      nextErrors.mobile = 'Please enter a valid 10-digit Indian mobile number.'
    }

    if (!form.password) {
      nextErrors.password = 'Password is required.'
    } else if (form.password.length < 8) {
      nextErrors.password = 'Password must be at least 8 characters.'
    }

    if (!form.confirmPassword) {
      nextErrors.confirmPassword = 'Confirm password is required.'
    } else if (form.confirmPassword !== form.password) {
      nextErrors.confirmPassword = 'Passwords do not match.'
    }

    if (!form.location.trim()) {
      nextErrors.location =
        accountType === 'candidate'
          ? 'Current location is required.'
          : 'Company location is required.'
    }

    if (!form.terms) {
      nextErrors.terms = 'You must accept the terms and conditions.'
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!validate()) return
    setIsSubmitting(true)
    setRequestError(undefined)
    try {
      if (accountType === 'candidate') {
        await registerCandidate({
          fullName: form.fullName.trim(),
          qualification: form.qualification.trim(),
          experienceType: form.experienceType,
          email: form.email.trim(),
          mobile: form.mobile.trim(),
          password: form.password,
          currentLocation: form.location.trim(),
          termsAccepted: true,
        })
      } else {
        await registerEmployer({
          companyName: form.companyName.trim(),
          contactPerson: form.contactPerson.trim(),
          email: form.email.trim(),
          mobile: form.mobile.trim(),
          password: form.password,
          location: form.location.trim(),
          termsAccepted: true,
        })
      }
      setIsSubmitted(true)
    } catch (error) {
      setRequestError(
        error instanceof Error ? error.message : 'Employer registration could not be completed.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  const strength = getPasswordStrength(form.password)
  const strengthColor =
    strength === 'Strong'
      ? 'text-success'
      : strength === 'Medium'
        ? 'text-accent'
        : 'text-error'

  const isCandidate = accountType === 'candidate'

  return (
    <AuthLayout
      badgeText="CREATE ACCOUNT"
      sideTitle="Create Your ADNV Account"
      sideDescription="Register to explore career opportunities or connect with recruitment services across multiple industries."
    >
      {/* Account Type Selector */}
      <div className="mb-6 grid grid-cols-2 gap-2 rounded-xl border border-border bg-background p-1">
        <button
          type="button"
          onClick={() => {
            setAccountType('candidate')
            setErrors({})
            setIsSubmitted(false)
            setRequestError(undefined)
          }}
          className={`rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
            isCandidate
              ? 'bg-primary text-white shadow-xs'
              : 'text-text-secondary hover:text-text-dark'
          }`}
        >
          Candidate
        </button>
        <button
          type="button"
          onClick={() => {
            setAccountType('employer')
            setErrors({})
            setIsSubmitted(false)
            setRequestError(undefined)
          }}
          className={`rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
            !isCandidate
              ? 'bg-primary text-white shadow-xs'
              : 'text-text-secondary hover:text-text-dark'
          }`}
        >
          Employer
        </button>
      </div>

      <h1 className="text-2xl font-bold text-primary">Create Your ADNV Account</h1>
      <p className="mt-1.5 text-sm text-text-secondary">
        Register to explore career opportunities or connect with recruitment services.
      </p>

      {isSubmitted ? (
        <div className="mt-6 rounded-xl border border-success/30 bg-success/5 p-6 text-center">
          <CheckCircle2
            className="mx-auto h-10 w-10 text-success"
            aria-hidden="true"
          />
          <h2 className="mt-3 text-lg font-bold text-primary">
            Registration Submitted
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-text-secondary">
            {isCandidate
              ? 'Your candidate account and profile were created. The profile is pending verification.'
              : 'Your employer account and company profile were created. An administrator must verify and activate the profile before it can be used to post jobs.'}
          </p>
          <div className="mt-5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setForm(INITIAL_STATE)
                setErrors({})
                setIsSubmitted(false)
                setRequestError(undefined)
              }}
            >
              Reset Form
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          {requestError && (
            <div
              role="alert"
              className="rounded-lg border border-error/30 bg-error/5 p-3 text-sm text-error"
            >
              {requestError}
            </div>
          )}
          {isCandidate ? (
            <AuthInput
              id="regFullName"
              label="Full Name"
              required
              value={form.fullName}
              onChange={(e) => updateField('fullName', e.target.value)}
              placeholder="Enter your full name"
              error={errors.fullName}
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <AuthInput
                id="regCompanyName"
                label="Company Name"
                required
                value={form.companyName}
                onChange={(e) => updateField('companyName', e.target.value)}
                placeholder="Enter company name"
                error={errors.companyName}
              />
              <AuthInput
                id="regContactPerson"
                label="Contact Person Name"
                required
                value={form.contactPerson}
                onChange={(e) => updateField('contactPerson', e.target.value)}
                placeholder="Enter contact person"
                error={errors.contactPerson}
              />
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <AuthInput
              id="regEmail"
              label={isCandidate ? 'Email Address' : 'Official Email Address'}
              type="email"
              required
              value={form.email}
              onChange={(e) => updateField('email', e.target.value)}
              placeholder="you@example.com"
              error={errors.email}
            />

            <AuthInput
              id="regMobile"
              label="Mobile Number"
              type="tel"
              inputMode="numeric"
              maxLength={10}
              required
              value={form.mobile}
              onChange={(e) =>
                updateField('mobile', e.target.value.replace(/\D/g, ''))
              }
              placeholder="10-digit Indian mobile number"
              error={errors.mobile}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <AuthInput
                id="regPassword"
                label="Password"
                isPassword
                required
                value={form.password}
                onChange={(e) => updateField('password', e.target.value)}
                placeholder="Minimum 8 characters"
                error={errors.password}
              />
              {strength && (
                <p className={`mt-1 text-xs font-medium ${strengthColor}`}>
                  Password strength: {strength}
                </p>
              )}
            </div>

            <AuthInput
              id="regConfirmPassword"
              label="Confirm Password"
              isPassword
              required
              value={form.confirmPassword}
              onChange={(e) => updateField('confirmPassword', e.target.value)}
              placeholder="Re-enter password"
              error={errors.confirmPassword}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {isCandidate && (
              <AuthInput
                id="regQualification"
                label="Highest Qualification"
                required
                value={form.qualification}
                onChange={(e) => updateField('qualification', e.target.value)}
                placeholder="e.g. Diploma, B.Tech, Degree"
                error={errors.qualification}
              />
            )}

            {isCandidate && (
              <div>
                <label
                  htmlFor="regExperienceType"
                  className="mb-1.5 block text-sm font-medium text-text-dark"
                >
                  Experience Level
                </label>
                <select
                  id="regExperienceType"
                  value={form.experienceType}
                  onChange={(event) =>
                    updateField(
                      'experienceType',
                      event.target.value === 'EXPERIENCED'
                        ? 'EXPERIENCED'
                        : 'FRESHER',
                    )
                  }
                  className="h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-dark focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/20"
                >
                  <option value="FRESHER">Fresher</option>
                  <option value="EXPERIENCED">Experienced</option>
                </select>
              </div>
            )}

            <div className={isCandidate ? '' : 'sm:col-span-2'}>
              <AuthInput
                id="regLocation"
                label={isCandidate ? 'Current Location' : 'Company Location'}
                required
                value={form.location}
                onChange={(e) => updateField('location', e.target.value)}
                placeholder="e.g. Hyderabad, Telangana"
                error={errors.location}
              />
            </div>
          </div>

          <div>
            <label className="flex items-start gap-2.5 text-sm text-text-dark">
              <input
                type="checkbox"
                checked={form.terms}
                onChange={(e) => updateField('terms', e.target.checked)}
                className="mt-1 h-4 w-4 rounded border-border text-primary focus:ring-secondary"
              />
              <span>
                I agree to the{' '}
                <Link
                  to="/contact"
                  className="font-medium text-secondary underline hover:text-primary"
                >
                  Terms and Conditions (Placeholder)
                </Link>
                . <span className="text-error">*</span>
              </span>
            </label>
            {errors.terms && (
              <p className="mt-1 text-xs text-error">{errors.terms}</p>
            )}
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full"
            isLoading={isSubmitting}
          >
            Create Account
          </Button>
        </form>
      )}

      <div className="mt-6 flex flex-col items-center justify-between gap-2 border-t border-border pt-5 text-sm sm:flex-row">
        <p className="text-text-secondary">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-semibold text-secondary hover:text-primary"
          >
            Login
          </Link>
        </p>
        <Link to="/" className="font-medium text-text-secondary hover:text-primary">
          Back to Home
        </Link>
      </div>
    </AuthLayout>
  )
}
