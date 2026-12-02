import { useState, type FormEvent } from 'react'
import { CheckCircle2, Lock, ShieldCheck } from 'lucide-react'
import { Badge, Button, Card } from '../../components/ui'

const INDUSTRY_OPTIONS = [
  'Pharmaceutical',
  'Chemical',
  'Manufacturing',
  'BPO',
  'HR & Corporate',
] as const

const EXPERIENCE_OPTIONS = [
  'Fresher',
  '0–1 Year',
  '1–3 Years',
  '3–5 Years',
  '5+ Years',
] as const

const EMPLOYMENT_OPTIONS = [
  'Full-time',
  'Part-time',
  'Contract',
  'Apprenticeship',
  'Temporary',
] as const

interface EmployerSettingsState {
  emailNotifications: boolean
  smsNotifications: boolean
  newApplicationAlerts: boolean
  interviewUpdates: boolean
  hiringRequirementUpdates: boolean
  jobStatusUpdates: boolean
  adnvUpdates: boolean
  preferredIndustries: string[]
  preferredExperience: string[]
  preferredEmploymentTypes: string[]
  companyProfileVisible: boolean
  allowCandidateContact: boolean
}

const INITIAL_SETTINGS: EmployerSettingsState = {
  emailNotifications: true,
  smsNotifications: false,
  newApplicationAlerts: true,
  interviewUpdates: true,
  hiringRequirementUpdates: true,
  jobStatusUpdates: true,
  adnvUpdates: false,
  preferredIndustries: ['Pharmaceutical', 'Manufacturing'],
  preferredExperience: ['Fresher', '0–1 Year'],
  preferredEmploymentTypes: ['Full-time'],
  companyProfileVisible: false,
  allowCandidateContact: false,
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

export function EmployerSettings() {
  const [settings, setSettings] = useState<EmployerSettingsState>(INITIAL_SETTINGS)
  const [saveMessage, setSaveMessage] = useState<string | undefined>(undefined)

  const updateToggle = (
    key:
      | 'emailNotifications'
      | 'smsNotifications'
      | 'newApplicationAlerts'
      | 'interviewUpdates'
      | 'hiringRequirementUpdates'
      | 'jobStatusUpdates'
      | 'adnvUpdates'
      | 'companyProfileVisible'
      | 'allowCandidateContact',
    value: boolean
  ) => {
    setSaveMessage(undefined)
    setSettings((prev) => ({ ...prev, [key]: value }))
  }

  const toggleArrayItem = (
    key:
      | 'preferredIndustries'
      | 'preferredExperience'
      | 'preferredEmploymentTypes',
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

  const handleSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSaveMessage(
      'Settings validated in demo mode. Backend integration is required to save your preferences permanently.'
    )
  }

  const handleReset = () => {
    setSettings(INITIAL_SETTINGS)
    setSaveMessage(undefined)
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Header */}
      <Card hoverable={false}>
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-primary">Account Settings</h1>
            <p className="mt-1 text-sm text-text-secondary">
              Manage your employer notification, hiring, and privacy preferences.
            </p>
          </div>
          <Badge variant="neutral">
            Frontend demonstration – backend integration pending.
          </Badge>
        </div>
      </Card>

      {/* Account Overview */}
      <Card hoverable={false}>
        <h2 className="border-b border-border pb-3 text-lg font-bold text-primary">
          Account Overview (Demo Information)
        </h2>
        <dl className="mt-4 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-lg border border-border bg-background/60 p-3.5">
            <dt className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
              Account Type
            </dt>
            <dd className="mt-1 font-bold text-primary">Employer</dd>
          </div>
          <div className="rounded-lg border border-border bg-background/60 p-3.5">
            <dt className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
              Account Name
            </dt>
            <dd className="mt-1 font-bold text-primary">Demo Employer</dd>
          </div>
          <div className="rounded-lg border border-border bg-background/60 p-3.5">
            <dt className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
              Account Status
            </dt>
            <dd className="mt-1 font-bold text-primary">Demo Account</dd>
          </div>
          <div className="rounded-lg border border-border bg-background/60 p-3.5">
            <dt className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
              Account Management
            </dt>
            <dd className="mt-1 font-bold text-accent">Backend Integration Pending</dd>
          </div>
        </dl>
      </Card>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Notification Preferences */}
        <Card hoverable={false}>
          <h2 className="border-b border-border pb-3 text-lg font-bold text-primary">
            Notification Preferences
          </h2>
          <div className="mt-2">
            <ToggleRow
              id="emp-email"
              label="Email Notifications"
              checked={settings.emailNotifications}
              onChange={(v) => updateToggle('emailNotifications', v)}
            />
            <ToggleRow
              id="emp-sms"
              label="SMS Notifications"
              checked={settings.smsNotifications}
              onChange={(v) => updateToggle('smsNotifications', v)}
            />
            <ToggleRow
              id="emp-apps"
              label="New Candidate Application Alerts"
              checked={settings.newApplicationAlerts}
              onChange={(v) => updateToggle('newApplicationAlerts', v)}
            />
            <ToggleRow
              id="emp-interview"
              label="Interview Updates"
              checked={settings.interviewUpdates}
              onChange={(v) => updateToggle('interviewUpdates', v)}
            />
            <ToggleRow
              id="emp-req"
              label="Hiring Requirement Updates"
              checked={settings.hiringRequirementUpdates}
              onChange={(v) => updateToggle('hiringRequirementUpdates', v)}
            />
            <ToggleRow
              id="emp-jobstatus"
              label="Job Posting Status Updates"
              checked={settings.jobStatusUpdates}
              onChange={(v) => updateToggle('jobStatusUpdates', v)}
            />
            <ToggleRow
              id="emp-adnv"
              label="ADNV Recruitment Updates"
              checked={settings.adnvUpdates}
              onChange={(v) => updateToggle('adnvUpdates', v)}
            />
          </div>
        </Card>

        {/* Hiring Preferences */}
        <Card hoverable={false}>
          <h2 className="border-b border-border pb-3 text-lg font-bold text-primary">
            Hiring Preferences
          </h2>
          <div className="mt-5 space-y-5">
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
                Preferred Candidate Experience
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {EXPERIENCE_OPTIONS.map((item) => {
                  const selected = settings.preferredExperience.includes(item)
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => toggleArrayItem('preferredExperience', item)}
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
                Preferred Employment Types
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {EMPLOYMENT_OPTIONS.map((item) => {
                  const selected = settings.preferredEmploymentTypes.includes(item)
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() =>
                        toggleArrayItem('preferredEmploymentTypes', item)
                      }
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
          </div>
        </Card>

        {/* Privacy and Account Controls */}
        <Card hoverable={false}>
          <div className="flex items-center gap-2 border-b border-border pb-3">
            <ShieldCheck className="h-5 w-5 text-secondary" aria-hidden="true" />
            <h2 className="text-lg font-bold text-primary">
              Privacy and Account Controls (Demonstration)
            </h2>
          </div>

          <div className="mt-2">
            <ToggleRow
              id="emp-priv-vis"
              label="Company Profile Visibility"
              checked={settings.companyProfileVisible}
              onChange={(v) => updateToggle('companyProfileVisible', v)}
            />
            <ToggleRow
              id="emp-priv-contact"
              label="Allow Candidate Contact"
              checked={settings.allowCandidateContact}
              onChange={(v) => updateToggle('allowCandidateContact', v)}
            />
          </div>

          <p className="mt-3 text-xs text-text-secondary">
            Actual account visibility and candidate contact permissions will take effect
            after backend integration.
          </p>
        </Card>

        {saveMessage && (
          <div className="flex items-center gap-2 rounded-lg border border-success/30 bg-success/5 p-3.5 text-sm text-success">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{saveMessage}</span>
          </div>
        )}

        <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
          <Button type="button" variant="outline" size="md" onClick={handleReset}>
            Reset Demo Settings
          </Button>
          <Button type="submit" variant="primary" size="md">
            Save Settings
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
          Secure password management will become available after backend authentication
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
