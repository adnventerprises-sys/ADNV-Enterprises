import { useState, type FormEvent } from 'react'
import {
  Link,
  Navigate,
  useLocation,
  useNavigate,
  useSearchParams,
} from 'react-router-dom'
import { AuthInput } from '../../components/auth/AuthInput'
import { AuthLayout } from '../../components/auth/AuthLayout'
import { Button } from '../../components/ui'
import { getCandidateToken, getEmployerToken } from '../../services/api'
import { loginCandidate } from '../../services/candidateAuth'
import { loginEmployer } from '../../services/employerAuth'

type AccountType = 'candidate' | 'employer'

interface LoginErrors {
  email?: string
  password?: string
}

interface LoginLocationState {
  from?: string
}

export function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const [accountType, setAccountType] = useState<AccountType>(
    searchParams.get('account') === 'employer' ? 'employer' : 'candidate',
  )
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(false)
  const [errors, setErrors] = useState<LoginErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [requestError, setRequestError] = useState<string>()

  const validate = (): boolean => {
    const nextErrors: LoginErrors = {}
    if (!email.trim()) {
      nextErrors.email = 'Email address is required.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.'
    }

    if (!password) {
      nextErrors.password = 'Password is required.'
    } else if (password.length < 8) {
      nextErrors.password = 'Password must be at least 8 characters.'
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
        await loginCandidate(email.trim(), password, rememberMe)
      } else {
        await loginEmployer(email.trim(), password, rememberMe)
      }
      const state = location.state as LoginLocationState | null
      const routePrefix = accountType === 'candidate' ? '/candidate/' : '/employer/'
      const destination = state?.from?.startsWith(routePrefix)
        ? state.from
        : accountType === 'candidate'
          ? '/candidate/dashboard'
          : '/employer/dashboard'
      navigate(destination, { replace: true })
    } catch (loginError) {
      setRequestError(
        loginError instanceof Error
          ? loginError.message
          : 'Unable to sign in. Please try again.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  const isCandidate = accountType === 'candidate'

  if (isCandidate && getCandidateToken()) {
    return <Navigate to="/candidate/dashboard" replace />
  }
  if (!isCandidate && getEmployerToken()) {
    return <Navigate to="/employer/dashboard" replace />
  }

  return (
    <AuthLayout
      badgeText="ACCOUNT ACCESS"
      sideTitle="Connecting Talent with Opportunities."
      sideDescription="Access your ADNV Enterprises portal to explore career opportunities or manage your organization's recruitment requirements."
    >
      {/* Account Type Selector */}
      <div className="mb-6 grid grid-cols-2 gap-2 rounded-xl border border-border bg-background p-1">
        <button
          type="button"
          onClick={() => {
            setAccountType('candidate')
            setRequestError(undefined)
          }}
          className={`rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
            isCandidate
              ? 'bg-primary text-white shadow-xs'
              : 'text-text-secondary hover:text-text-dark'
          }`}
        >
          Candidate Login
        </button>
        <button
          type="button"
          onClick={() => {
            setAccountType('employer')
            setRequestError(undefined)
          }}
          className={`rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
            !isCandidate
              ? 'bg-primary text-white shadow-xs'
              : 'text-text-secondary hover:text-text-dark'
          }`}
        >
          Employer Login
        </button>
      </div>

      <h1 className="text-2xl font-bold text-primary">
        {isCandidate ? 'Welcome Back, Candidate!' : 'Welcome Back, Employer!'}
      </h1>
      <p className="mt-1.5 text-sm text-text-secondary">
        {isCandidate
          ? 'Sign in to continue exploring opportunities and managing your account.'
          : 'Sign in to continue managing your hiring requirements and account.'}
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
          {requestError && (
            <p role="alert" className="rounded-lg bg-error/10 p-3 text-sm text-error">
              {requestError}
            </p>
          )}
          <AuthInput
            id="loginEmail"
            label="Email Address"
            type="email"
            required
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }))
            }}
            placeholder="you@example.com"
            error={errors.email}
          />

          <AuthInput
            id="loginPassword"
            label="Password"
            isPassword
            required
            value={password}
            onChange={(e) => {
              setPassword(e.target.value)
              if (errors.password) {
                setErrors((prev) => ({ ...prev, password: undefined }))
              }
            }}
            placeholder="Enter your password"
            error={errors.password}
          />

          <div className="flex items-center justify-between text-sm">
            <label className="flex items-center gap-2 text-text-dark">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 rounded border-border text-primary focus:ring-secondary"
              />
              <span>Remember Me</span>
            </label>

            <Link
              to="/forgot-password"
              className="font-medium text-secondary hover:text-primary"
            >
              Forgot Password?
            </Link>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full"
            isLoading={isSubmitting}
          >
            {isSubmitting ? 'Signing in...' : 'Login'}
          </Button>
      </form>

      <div className="mt-6 flex flex-col items-center justify-between gap-2 border-t border-border pt-5 text-sm sm:flex-row">
        <p className="text-text-secondary">
          Don&apos;t have an account?{' '}
          <Link
            to="/register"
            className="font-semibold text-secondary hover:text-primary"
          >
            Create Account
          </Link>
        </p>
        <Link to="/" className="font-medium text-text-secondary hover:text-primary">
          Back to Home
        </Link>
      </div>

    </AuthLayout>
  )
}
