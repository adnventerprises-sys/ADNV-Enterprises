import { useState, type FormEvent } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { AuthInput } from '../../components/auth/AuthInput'
import { AuthLayout } from '../../components/auth/AuthLayout'
import { Button } from '../../components/ui'
import { getAdminToken } from '../../services/api'
import { loginAdmin } from '../../services/adminAuth'

interface LoginLocationState {
  from?: string
}

export function AdminLogin() {
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string>()
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (getAdminToken()) {
    return <Navigate to="/admin/industries" replace />
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(undefined)
    setIsSubmitting(true)

    try {
      await loginAdmin(email.trim(), password)
      const state = location.state as LoginLocationState | null
      const destination =
        state?.from?.startsWith('/admin/') && state.from !== '/admin/login'
          ? state.from
          : '/admin/industries'
      navigate(destination, { replace: true })
    } catch (loginError) {
      setError(
        loginError instanceof Error
          ? loginError.message
          : 'Unable to sign in. Please try again.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthLayout
      badgeText="ADMIN ACCESS"
      sideTitle="Manage the ADNV portal."
      sideDescription="Sign in with an administrator account to manage industries and other portal settings."
    >
      <h1 className="text-2xl font-bold text-primary">Admin Sign In</h1>
      <p className="mt-1.5 text-sm text-text-secondary">
        Use your administrator account to continue.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        <AuthInput
          id="adminLoginEmail"
          label="Email Address"
          type="email"
          autoComplete="username"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <AuthInput
          id="adminLoginPassword"
          label="Password"
          isPassword
          autoComplete="current-password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />

        {error && (
          <p role="alert" className="rounded-lg bg-error/10 p-3 text-sm text-error">
            {error}
          </p>
        )}

        <Button
          type="submit"
          variant="primary"
          size="lg"
          className="w-full"
          disabled={isSubmitting || !email.trim() || !password}
        >
          {isSubmitting ? 'Signing in...' : 'Sign In'}
        </Button>
      </form>
    </AuthLayout>
  )
}