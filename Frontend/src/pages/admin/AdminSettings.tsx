import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, Globe, LayoutDashboard, LogOut } from 'lucide-react'
import {
  AdminNotificationSettings,
  type AdminNotificationState,
} from '../../components/admin/AdminNotificationSettings'
import {
  AdminPreferenceSettings,
  type AdminPreferenceState,
} from '../../components/admin/AdminPreferenceSettings'
import { AdminProfileSettings } from '../../components/admin/AdminProfileSettings'
import { AdminSecuritySettings } from '../../components/admin/AdminSecuritySettings'
import { Badge, Button, Card } from '../../components/ui'
import {
  changeAdminPassword,
  deleteAdminProfilePhoto,
  getAdminSettings,
  saveAdminSettings,
  updateAdminProfile,
  uploadAdminProfilePhoto,
  type AdminPreferenceSettings as PreferenceSettingsData,
  type AdminSettingsData,
} from '../../services/adminSettings'
import { clearAdminToken } from '../../services/api'

const TABLE_ROWS_TO_API: Record<AdminPreferenceState['tableRows'], 10 | 25 | 50> = {
  '10': 10,
  '25': 25,
  '50': 50,
}

function toUiPreferences(preferences: PreferenceSettingsData): AdminPreferenceState {
  return {
    ...preferences,
    tableRows: String(preferences.tableRows) as AdminPreferenceState['tableRows'],
  }
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Settings could not be loaded.'
}

export function AdminSettings() {
  const [settings, setSettings] = useState<AdminSettingsData | null>(null)
  const [notifications, setNotifications] = useState<AdminNotificationState | null>(null)
  const [preferences, setPreferences] = useState<AdminPreferenceState | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | undefined>()
  const [saveMessage, setSaveMessage] = useState<string | undefined>()
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    setIsLoading(true)
    setError(undefined)
    getAdminSettings(controller.signal)
      .then((result) => {
        setSettings(result)
        setNotifications(result.notifications)
        setPreferences(toUiPreferences(result.preferences))
      })
      .catch((loadError: unknown) => {
        if (!controller.signal.aborted) setError(getErrorMessage(loadError))
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false)
      })
    return () => controller.abort()
  }, [retryCount])

  const dispatchPreferencesUpdated = (nextPreferences: PreferenceSettingsData) => {
    window.dispatchEvent(
      new CustomEvent('adnv:admin-settings-updated', {
        detail: { preferences: nextPreferences },
      }),
    )
  }

  const handleToggleNotification = (key: keyof AdminNotificationState) => {
    setSaveMessage(undefined)
    setNotifications((previous) =>
      previous ? { ...previous, [key]: !previous[key] } : previous,
    )
  }

  const handlePreferenceChange = <K extends keyof AdminPreferenceState>(
    key: K,
    value: AdminPreferenceState[K],
  ) => {
    setSaveMessage(undefined)
    setPreferences((previous) =>
      previous ? { ...previous, [key]: value } : previous,
    )
  }

  const handleSaveAll = async () => {
    if (!notifications || !preferences) return
    setIsSaving(true)
    setError(undefined)
    setSaveMessage(undefined)
    try {
      const saved = await saveAdminSettings({
        notifications,
        preferences: {
          ...preferences,
          tableRows: TABLE_ROWS_TO_API[preferences.tableRows],
        },
      })
      setSettings(saved)
      setNotifications(saved.notifications)
      setPreferences(toUiPreferences(saved.preferences))
      dispatchPreferencesUpdated(saved.preferences)
      setSaveMessage('Notification and dashboard preferences saved.')
    } catch (saveError) {
      setError(getErrorMessage(saveError))
    } finally {
      setIsSaving(false)
    }
  }

  const handleResetAll = async () => {
    setIsSaving(true)
    setError(undefined)
    setSaveMessage(undefined)
    try {
      const saved = await getAdminSettings()
      setSettings(saved)
      setNotifications(saved.notifications)
      setPreferences(toUiPreferences(saved.preferences))
      dispatchPreferencesUpdated(saved.preferences)
    } catch (resetError) {
      setError(getErrorMessage(resetError))
    } finally {
      setIsSaving(false)
    }
  }

  const handleSaveProfile = async (input: Parameters<typeof updateAdminProfile>[0]) => {
    const profile = await updateAdminProfile(input)
    setSettings((previous) => previous ? { ...previous, profile } : previous)
    window.dispatchEvent(
      new CustomEvent('adnv:admin-profile-updated', {
        detail: { fullName: profile.fullName },
      }),
    )
    return profile
  }

  const handleUploadPhoto = async (file: File) => {
    await uploadAdminProfilePhoto(file)
    setSettings((previous) =>
      previous
        ? {
            ...previous,
            profile: {
              ...previous.profile,
              photoAvailable: true,
              photoFileName: file.name,
            },
          }
        : previous,
    )
  }

  const handleDeletePhoto = async () => {
    await deleteAdminProfilePhoto()
    setSettings((previous) =>
      previous
        ? {
            ...previous,
            profile: {
              ...previous.profile,
              photoAvailable: false,
              photoFileName: null,
            },
          }
        : previous,
    )
  }

  const handleChangePassword = async (input: {
    currentPassword: string
    newPassword: string
  }) => {
    await changeAdminPassword(input)
    clearAdminToken()
    window.location.assign('/admin/login?passwordChanged=1')
  }

  const handleLogout = () => {
    clearAdminToken()
    document.documentElement.removeAttribute('data-admin-theme')
    window.location.assign('/admin/login')
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Card hoverable={false}>
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-primary">Account Settings</h1>
            <p className="mt-1 text-sm text-text-secondary">
              Manage your administrator profile, security, notifications, and dashboard preferences.
            </p>
          </div>
          <Badge variant="neutral">
            {isLoading ? 'Loading saved settings…' : 'Settings are saved to your admin account.'}
          </Badge>
        </div>
      </Card>

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-300 bg-red-50 p-3.5 text-sm text-red-800"
        >
          <span>{error}</span>
          {!settings && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setRetryCount((count) => count + 1)}
            >
              Retry
            </Button>
          )}
        </div>
      )}

      {isLoading && !settings && (
        <p role="status" className="text-sm text-text-secondary">
          Loading your saved account settings…
        </p>
      )}

      {settings && notifications && preferences && (
        <>
          <AdminProfileSettings
            profile={settings.profile}
            onSave={handleSaveProfile}
            onUploadPhoto={handleUploadPhoto}
            onDeletePhoto={handleDeletePhoto}
          />

          <AdminSecuritySettings onChangePassword={handleChangePassword} />

          <AdminNotificationSettings
            notifications={notifications}
            onToggle={handleToggleNotification}
          />

          <AdminPreferenceSettings
            preferences={preferences}
            onChange={handlePreferenceChange}
          />

          {saveMessage && (
            <div className="flex items-center gap-2 rounded-lg border border-success/30 bg-success/5 p-3.5 text-sm text-success">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{saveMessage}</span>
            </div>
          )}

          <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={() => void handleResetAll()}
              disabled={isSaving}
            >
              Reset Settings
            </Button>
            <Button
              type="button"
              variant="primary"
              size="md"
              onClick={() => void handleSaveAll()}
              disabled={isSaving}
            >
              {isSaving ? 'Saving…' : 'Save Settings'}
            </Button>
          </div>
        </>
      )}

      <Card hoverable={false}>
        <h2 className="border-b border-border pb-3 text-lg font-bold text-primary">
          Account Actions
        </h2>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link to="/">
            <Button variant="outline" size="sm">
              <Globe className="h-4 w-4" aria-hidden="true" />
              <span>View Public Website</span>
            </Button>
          </Link>
          <Link to="/admin/dashboard">
            <Button variant="outline" size="sm">
              <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
              <span>Back to Admin Dashboard</span>
            </Button>
          </Link>
          <Button type="button" variant="outline" size="sm" onClick={handleLogout}>
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Logout</span>
          </Button>
        </div>
      </Card>
    </div>
  )
}
