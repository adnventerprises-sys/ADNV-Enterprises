import { useState, type FormEvent } from 'react'
import { Lock, ShieldAlert } from 'lucide-react'
import { AuthInput } from '../auth/AuthInput'
import { Badge, Button, Card } from '../ui'

interface AdminSecuritySettingsProps {
  onChangePassword: (input: {
    currentPassword: string
    newPassword: string
  }) => Promise<void>
}

function getStrength(password: string): 'Weak' | 'Medium' | 'Strong' | null {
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

export function AdminSecuritySettings({
  onChangePassword,
}: AdminSecuritySettingsProps) {
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState<string | undefined>()
  const [message, setMessage] = useState<string | undefined>()
  const [isSaving, setIsSaving] = useState(false)

  const strength = getStrength(newPassword)
  const strengthColor =
    strength === 'Strong'
      ? 'text-success'
      : strength === 'Medium'
        ? 'text-accent'
        : 'text-error'
  const newPasswordError =
    newPassword && newPassword.length < 8
      ? 'New password must be at least 8 characters.'
      : newPassword && new TextEncoder().encode(newPassword).length > 72
        ? 'New password must be no more than 72 UTF-8 bytes.'
      : undefined
  const confirmError =
    confirmPassword && confirmPassword !== newPassword
      ? 'New password and confirm password do not match.'
      : undefined
  const samePasswordError =
    currentPassword && newPassword && currentPassword === newPassword
      ? 'New password must be different from the current password.'
      : undefined

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(undefined)
    setMessage(undefined)
    if (
      !currentPassword ||
      newPassword.length < 8 ||
      new TextEncoder().encode(newPassword).length > 72 ||
      confirmPassword !== newPassword
    ) {
      setError('Enter your current password and a matching new password of 8 characters or more and no more than 72 UTF-8 bytes.')
      return
    }
    if (currentPassword === newPassword) {
      setError('New password must be different from the current password.')
      return
    }

    setIsSaving(true)
    try {
      await onChangePassword({ currentPassword, newPassword })
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setMessage('Password changed. Sign in again with your new password.')
    } catch (changeError) {
      setError(
        changeError instanceof Error
          ? changeError.message
          : 'Password could not be changed.',
      )
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Card hoverable={false}>
      <div className="flex items-center justify-between border-b border-border pb-3">
        <div className="flex items-center gap-2">
          <Lock className="h-5 w-5 text-primary" aria-hidden="true" />
          <h2 className="text-lg font-bold text-primary">Security Settings</h2>
        </div>
        <Badge variant="neutral">Password changes are protected by your current password.</Badge>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <AuthInput
            id="admCurrPass"
            label="Current Password"
            isPassword
            value={currentPassword}
            onChange={(event) => setCurrentPassword(event.target.value)}
            placeholder="Current password"
          />
          <div>
            <AuthInput
              id="admNewPass"
              label="New Password"
              isPassword
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              placeholder="Minimum 8 characters"
              error={newPasswordError ?? samePasswordError}
            />
            {strength && (
              <p className={`mt-1 text-xs font-medium ${strengthColor}`}>
                Strength: {strength}
              </p>
            )}
          </div>
          <AuthInput
            id="admConfPass"
            label="Confirm New Password"
            isPassword
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            placeholder="Re-enter new password"
            error={confirmError}
          />
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-4">
          <div className="flex items-center gap-2 text-sm text-text-secondary">
            <ShieldAlert className="h-4 w-4 text-accent" aria-hidden="true" />
            <span>
              Two-factor authentication is not configured for this admin account.
            </span>
          </div>
          <Button type="submit" variant="outline" size="sm" disabled={isSaving}>
            {isSaving ? 'Changing Password…' : 'Change Password'}
          </Button>
        </div>
      </form>

      {error && <p role="alert" className="mt-3 text-xs text-error">{error}</p>}
      {message && <p role="status" className="mt-3 text-xs text-success">{message}</p>}
    </Card>
  )
}
