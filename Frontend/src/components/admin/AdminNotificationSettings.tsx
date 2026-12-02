import { Bell } from 'lucide-react'
import { Badge, Card } from '../ui'

export interface AdminNotificationState {
  newCandidateRegistrations: boolean
  newEmployerRegistrations: boolean
  newJobSubmissions: boolean
  newApplications: boolean
  newHiringRequirements: boolean
  newContactEnquiries: boolean
  interviewUpdates: boolean
  systemNotifications: boolean
  websiteUpdates: boolean
  emailChannel: boolean
  smsChannel: boolean
  inAppChannel: boolean
}

export interface AdminNotificationSettingsProps {
  notifications: AdminNotificationState
  onToggle: (key: keyof AdminNotificationState) => void
}

const EVENT_TOGGLES: Array<{ key: keyof AdminNotificationState; label: string }> = [
  { key: 'newCandidateRegistrations', label: 'New Candidate Registrations' },
  { key: 'newEmployerRegistrations', label: 'New Employer Registrations' },
  { key: 'newJobSubmissions', label: 'New Job Submissions' },
  { key: 'newApplications', label: 'New Applications' },
  { key: 'newHiringRequirements', label: 'New Hiring Requirements' },
  { key: 'newContactEnquiries', label: 'New Contact Enquiries' },
  { key: 'interviewUpdates', label: 'Interview Updates' },
  { key: 'systemNotifications', label: 'Important System Notifications' },
  { key: 'websiteUpdates', label: 'ADNV Website Updates' },
]

const CHANNEL_TOGGLES: Array<{ key: keyof AdminNotificationState; label: string }> = [
  { key: 'emailChannel', label: 'Email Notifications' },
  { key: 'smsChannel', label: 'SMS Notifications' },
  { key: 'inAppChannel', label: 'In-app Notifications' },
]

export function AdminNotificationSettings({
  notifications,
  onToggle,
}: AdminNotificationSettingsProps) {
  return (
    <Card hoverable={false}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
        <div className="flex items-center gap-2">
          <Bell className="h-5 w-5 text-secondary" aria-hidden="true" />
          <h2 className="text-lg font-bold text-primary">Notification Settings</h2>
        </div>
        <Badge variant="neutral">
          Preferences save here; delivery needs an in-app feed or configured email/SMS provider.
        </Badge>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-x-8 divide-y divide-border md:grid-cols-2">
        {EVENT_TOGGLES.map(({ key, label }) => (
          <div key={key} className="flex items-center justify-between py-3">
            <span className="text-sm font-medium text-text-dark">{label}</span>
            <button
              type="button"
              role="switch"
              aria-checked={notifications[key]}
              aria-label={label}
              onClick={() => onToggle(key)}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                notifications[key] ? 'bg-secondary' : 'bg-border'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition ${
                  notifications[key] ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        ))}
      </div>

      <div className="mt-5 border-t border-border pt-4">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
          Notification Channels
        </h3>
        <div className="mt-3 flex flex-wrap gap-4">
          {CHANNEL_TOGGLES.map(({ key, label }) => (
            <label key={key} className="flex items-center gap-2 text-sm text-text-dark">
              <input
                type="checkbox"
                checked={notifications[key]}
                onChange={() => onToggle(key)}
                className="h-4 w-4 rounded border-border text-primary focus:ring-secondary"
              />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </div>
    </Card>
  )
}
