import { useState, type InputHTMLAttributes } from 'react'
import { Eye, EyeOff } from 'lucide-react'

export interface AuthInputProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string
  label: string
  required?: boolean
  error?: string
  isPassword?: boolean
}

export function AuthInput({
  id,
  label,
  required = false,
  error,
  isPassword = false,
  type = 'text',
  className = '',
  ...props
}: AuthInputProps) {
  const [showPassword, setShowPassword] = useState(false)
  const resolvedType = isPassword ? (showPassword ? 'text' : 'password') : type

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-text-dark">
        {label} {required && <span className="text-error">*</span>}
      </label>
      <div className="relative mt-1.5">
        <input
          id={id}
          type={resolvedType}
          className={`h-11 w-full rounded-lg border border-border bg-surface px-3.5 text-sm text-text-dark placeholder:text-text-secondary focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/20 ${
            isPassword ? 'pr-11' : ''
          } ${className}`.trim()}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? `Hide ${label}` : `Show ${label}`}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary hover:text-text-dark"
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        )}
      </div>
      {error && <p className="mt-1 text-xs text-error">{error}</p>}
    </div>
  )
}
