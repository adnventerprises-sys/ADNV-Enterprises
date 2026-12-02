import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2 } from 'lucide-react'
import { AuthInput } from '../../components/auth/AuthInput'
import { AuthLayout } from '../../components/auth/AuthLayout'
import { Button } from '../../components/ui'

export function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | undefined>(undefined)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!email.trim()) {
      setError('Email address is required.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.')
      return
    }

    setError(undefined)
    setIsSubmitting(true)
    setTimeout(() => {
      setIsSubmitting(false)
      setIsSubmitted(true)
    }, 450)
  }

  return (
    <AuthLayout
      badgeText="ACCOUNT RECOVERY"
      sideTitle="Password Recovery"
      sideDescription="Enter your email address to preview the password recovery workflow in this frontend demo."
    >
      <h1 className="text-2xl font-bold text-primary">Forgot Your Password?</h1>
      <p className="mt-1.5 text-sm text-text-secondary">
        Enter your registered email address to begin the password recovery process.
      </p>

      {isSubmitted ? (
        <div className="mt-6 rounded-xl border border-success/30 bg-success/5 p-6 text-center">
          <CheckCircle2
            className="mx-auto h-10 w-10 text-success"
            aria-hidden="true"
          />
          <h2 className="mt-3 text-lg font-bold text-primary">
            Recovery Request Validated (Demo)
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-text-secondary">
            Your email format was validated in this frontend demo. Password recovery
            requires backend authentication and email service integration.
          </p>
          <div className="mt-5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setEmail('')
                setError(undefined)
                setIsSubmitted(false)
              }}
            >
              Try Another Email
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
          <AuthInput
            id="forgotEmail"
            label="Email Address"
            type="email"
            required
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              if (error) setError(undefined)
            }}
            placeholder="you@example.com"
            error={error}
          />

          <Button
            type="submit"
            variant="primary"
            size="lg"
            isLoading={isSubmitting}
            className="w-full"
          >
            Continue
          </Button>
        </form>
      )}

      <div className="mt-6 flex flex-col items-center justify-between gap-2 border-t border-border pt-5 text-sm sm:flex-row">
        <Link to="/login" className="font-semibold text-secondary hover:text-primary">
          Back to Login
        </Link>
        <Link to="/" className="font-medium text-text-secondary hover:text-primary">
          Back to Home
        </Link>
      </div>
    </AuthLayout>
  )
}
