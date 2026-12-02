import { useEffect, useState, type FormEvent } from 'react'
import { CheckCircle2, Lock, ShieldCheck } from 'lucide-react'
import { Badge, Button, Card } from '../../components/ui'
import { getCandidateDashboard } from '../../services/candidateDashboard'
import {
  getCandidateSettings,
  updateCandidateSettings,
  type CandidateSettingsData,
} from '../../services/candidatePortal'

const INDUSTRY_OPTIONS = [
  'Pharmaceutical',
  'Chemical',
  'Manufacturing',
  'BPO',
  'HR & Corporate',
] as const

const LOCATION_OPTIONS = [
  'Hyderabad',
  'Kukatpally',
  'Madhapur',
  'Gachibowli',
  'Secunderabad',
] as const

const EMPLOYMENT_OPTIONS = [
  'Full-time',
  'Part-time',
  'Contract',
  'Apprenticeship',
] as const

const EXPERIENCE_OPTIONS = [
  'Fresher',
  '0–1 Year',
  '1–3 Years',
  '3–5 Years',
] as const

const EMPTY_SETTINGS: CandidateSettingsData = {
  emailNotifications: false,
  smsNotifications: false,
  phoneContact: false,
  interviewUpdates: false,
  applicationStatusUpdates: false,
  preferredIndustries: [],
  preferredLocations: [],
  employmentTypes: [],
  experienceLevels: [],
  jobAlertsEnabled: false,
  profileVisible: false,
  allowEmployerView: false,
}

function ToggleRow({
  id,
  label,
  checked,
  onChange,
}: {
  id: string
  label: string
  checked: boolean
  onChange: (next: boolean) => void
}) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-border py-3 last:border-b-0">
      <label htmlFor={id} className="text-sm font-medium text-text-dark">
        {label}
      </label>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary/40 ${
          checked ? 'bg-secondary' : 'bg-border'
        }`}
      >
        <span
          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition duration-200 ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  )
}

export function CandidateSettings() {
  const [settings, setSettings] = useState<CandidateSettingsData>(EMPTY_SETTINGS)
  const [savedSettings, setSavedSettings] = useState<CandidateSettingsData>(EMPTY_SETTINGS)
  const [candidateName, setCandidateName] = useState('')
  const [candidateEmail, setCandidateEmail] = useState('')
  const [candidateStatus, setCandidateStatus] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string>()
  const [saveMessage, setSaveMessage] = useState<string | undefined>(undefined)

  useEffect(() => {
    const controller = new AbortController()
    void Promise.all([
      getCandidateSettings(controller.signal),
      getCandidateDashboard(controller.signal),
    ])
      .then(([nextSettings, dashboard]) => {
        if (controller.signal.aborted) return
        setSettings(nextSettings)
        setSavedSettings(nextSettings)
        setCandidateName(dashboard.candidateName)
        setCandidateEmail(dashboard.email)
        setCandidateStatus(dashboard.profileStatus)
      })
      .catch((requestError: unknown) => {
        if (!controller.signal.aborted) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : 'Account settings could not be loaded.',
          )
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false)
      })
    return () => controller.abort()
  }, [])

  const toggleArrayItem = (
    key:
      | 'preferredIndustries'
      | 'preferredLocations'
      | 'employmentTypes'
      | 'experienceLevels',
    value: string
  ) => {
    setSaveMessage(undefined)
    setSettings((prev) => {
      const current = prev[key]
      const next = current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value]
      return { ...prev, [key]: next }
    })
  }

  const updateToggle = (
    key:
      | 'emailNotifications'
      | 'smsNotifications'
      | 'phoneContact'
      | 'interviewUpdates'
      | 'applicationStatusUpdates'
      | 'jobAlertsEnabled'
      | 'profileVisible'
      | 'allowEmployerView',
    value: boolean
  ) => {
    setSaveMessage(undefined)
    setSettings((prev) => ({ ...prev, [key]: value }))
  }

  const handleSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(undefined)
    setSaveMessage(undefined)
    setIsSaving(true)
    void updateCandidateSettings(settings)
      .then((saved) => {
        setSettings(saved)
        setSavedSettings(saved)
        setSaveMessage('Your account preferences were saved.')
      })
      .catch((requestError: unknown) => {
        setError(
          requestError instanceof Error
            ? requestError.message
            : 'Account preferences could not be saved.',
        )
      })
      .finally(() => setIsSaving(false))
  }

  const handleReset = () => {
    setSettings(savedSettings)
    setSaveMessage(undefined)
    setError(undefined)
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Header */}
      <Card hoverable={false}>
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-primary">Account Settings</h1>
            <p className="mt-1 text-sm text-text-secondary">
              Manage your notification, job alert, and privacy preferences.
            </p>
          </div>
          <Badge variant="neutral">
            {isLoading ? 'Loading account settings' : 'Saved to your account'}
          </Badge>
        </div>
      </Card>

      {error && (
        <Card hoverable={false}>
          <p role="alert" className="text-sm text-error">
            Account settings could not be loaded or saved: {error}
          </p>
        </Card>
      )}

      {/* Account Overview */}
      <Card hoverable={false}>
        <h2 className="border-b border-border pb-3 text-lg font-bold text-primary">
          Account Overview
        </h2>
        <dl className="mt-4 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-lg border border-border bg-background/60 p-3.5">
            <dt className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
              Account Type
            </dt>
            <dd className="mt-1 font-bold text-primary">Candidate</dd>
          </div>
          <div className="rounded-lg border border-border bg-background/60 p-3.5">
            <dt className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
              Account Email
            </dt>
            <dd className="mt-1 break-all font-bold text-primary">
              {isLoading ? 'Loading...' : candidateEmail || 'Unavailable'}
            </dd>
          </div>
          <div className="rounded-lg border border-border bg-background/60 p-3.5">
            <dt className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
              Account Status
            </dt>
            <dd className="mt-1 font-bold text-primary">
              {isLoading ? 'Loading...' : candidateStatus || 'Unavailable'}
            </dd>
          </div>
          <div className="rounded-lg border border-border bg-background/60 p-3.5">
            <dt className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
              Account Name
            </dt>
            <dd className="mt-1 font-bold text-primary">
              {isLoading ? 'Loading...' : candidateName || 'Unavailable'}
            </dd>
          </div>
        </dl>
      </Card>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Contact Preferences */}
        <Card hoverable={false}>
          <h2 className="border-b border-border pb-3 text-lg font-bold text-primary">
            Contact Preferences
          </h2>
          <div className="mt-2">
            <ToggleRow
              id="pref-email"
              label="Email Notifications"
              checked={settings.emailNotifications}
              onChange={(v) => updateToggle('emailNotifications', v)}
            />
            <ToggleRow
              id="pref-sms"
              label="SMS Notifications"
              checked={settings.smsNotifications}
              onChange={(v) => updateToggle('smsNotifications', v)}
            />
            <ToggleRow
              id="pref-phone"
              label="Phone Contact Preferences"
              checked={settings.phoneContact}
              onChange={(v) => updateToggle('phoneContact', v)}
            />
            <ToggleRow
              id="pref-interview"
              label="Interview Updates"
              checked={settings.interviewUpdates}
              onChange={(v) => updateToggle('interviewUpdates', v)}
            />
            <ToggleRow
              id="pref-status"
              label="Application Status Updates"
              checked={settings.applicationStatusUpdates}
              onChange={(v) => updateToggle('applicationStatusUpdates', v)}
            />
          </div>
        </Card>

        {/* Job Alert Preferences */}
        <Card hoverable={false}>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
            <h2 className="text-lg font-bold text-primary">Job Alert Preferences</h2>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-text-secondary">
                Job Alert Notifications
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={settings.jobAlertsEnabled}
                aria-label="Job Alert Notifications"
                onClick={() =>
                  updateToggle('jobAlertsEnabled', !settings.jobAlertsEnabled)
                }
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
                  settings.jobAlertsEnabled ? 'bg-secondary' : 'bg-border'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition duration-200 ${
                    settings.jobAlertsEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>

          <div className="mt-5 space-y-5">
            <p className="text-xs text-text-secondary">
              These preferences are saved to your account. Automated email or SMS alerts
              require delivery providers to be configured.
            </p>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
                Preferred Industries
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {INDUSTRY_OPTIONS.map((item) => {
                  const selected = settings.preferredIndustries.includes(item)
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => toggleArrayItem('preferredIndustries', item)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        selected
                          ? 'bg-primary text-white'
                          : 'border border-border bg-background text-text-secondary hover:text-text-dark'
                      }`}
                    >
                      {item}
                    </button>
                  )
                })}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
                Preferred Locations
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {LOCATION_OPTIONS.map((item) => {
                  const selected = settings.preferredLocations.includes(item)
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => toggleArrayItem('preferredLocations', item)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        selected
                          ? 'bg-secondary text-white'
                          : 'border border-border bg-background text-text-secondary hover:text-text-dark'
                      }`}
                    >
                      {item}
                    </button>
                  )
                })}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
                Employment Type
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {EMPLOYMENT_OPTIONS.map((item) => {
                  const selected = settings.employmentTypes.includes(item)
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => toggleArrayItem('employmentTypes', item)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        selected
                          ? 'bg-primary text-white'
                          : 'border border-border bg-background text-text-secondary hover:text-text-dark'
                      }`}
                    >
                      {item}
                    </button>
                  )
                })}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
                Experience Level
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {EXPERIENCE_OPTIONS.map((item) => {
                  const selected = settings.experienceLevels.includes(item)
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => toggleArrayItem('experienceLevels', item)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        selected
                          ? 'bg-secondary text-white'
                          : 'border border-border bg-background text-text-secondary hover:text-text-dark'
                      }`}
                    >
                      {item}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        </Card>

        {/* Privacy Settings */}
        <Card hoverable={false}>
          <div className="flex items-center gap-2 border-b border-border pb-3">
            <ShieldCheck className="h-5 w-5 text-secondary" aria-hidden="true" />
            <h2 className="text-lg font-bold text-primary">
              Privacy Preferences
            </h2>
          </div>

          <div className="mt-2">
            <ToggleRow
              id="priv-visibility"
              label="Profile Visibility"
              checked={settings.profileVisible}
              onChange={(v) => updateToggle('profileVisible', v)}
            />
            <ToggleRow
              id="priv-employer"
              label="Allow employers to view candidate profile"
              checked={settings.allowEmployerView}
              onChange={(v) => updateToggle('allowEmployerView', v)}
            />
          </div>

          <p className="mt-3 text-xs text-text-secondary">
            These choices are saved. Employer profile discovery and automated
            notifications are not enabled yet.
          </p>
        </Card>

        {/* Save Feedback */}
        {saveMessage && (
          <div className="flex items-center gap-2 rounded-lg border border-success/30 bg-success/5 p-3.5 text-sm text-success">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{saveMessage}</span>
          </div>
        )}

        {/* Save and Reset */}
        <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
          <Button type="button" variant="outline" size="md" onClick={handleReset} disabled={isLoading || isSaving}>
            Discard Changes
          </Button>
          <Button type="submit" variant="primary" size="md" isLoading={isSaving} disabled={isLoading}>
            Save Preferences
          </Button>
        </div>
      </form>

      {/* Password Management */}
      <Card hoverable={false}>
        <div className="flex items-center gap-2 border-b border-border pb-3">
          <Lock className="h-5 w-5 text-primary" aria-hidden="true" />
          <h2 className="text-lg font-bold text-primary">Password Management</h2>
        </div>
        <p className="mt-3 text-sm text-text-secondary">
          Password management will become available after secure backend authentication
          is implemented.
        </p>
        <div className="mt-4">
          <Button type="button" variant="outline" size="sm" disabled>
            Change Password
          </Button>
        </div>
      </Card>
    </div>
  )
}
