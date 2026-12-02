import { Sliders } from 'lucide-react'
import { Card } from '../ui'

export interface AdminPreferenceState {
  theme: 'Light' | 'Dark' | 'System'
  defaultPage: 'Dashboard' | 'Jobs' | 'Applications' | 'Candidates'
  tableRows: '10' | '25' | '50'
  sidebarMode: 'Expanded' | 'Collapsed'
  language: 'English'
}

export interface AdminPreferenceSettingsProps {
  preferences: AdminPreferenceState
  onChange: <K extends keyof AdminPreferenceState>(
    key: K,
    value: AdminPreferenceState[K]
  ) => void
}

export function AdminPreferenceSettings({
  preferences,
  onChange,
}: AdminPreferenceSettingsProps) {
  const selectClass =
    'mt-1.5 h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-dark focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/20'
  const labelClass = 'block text-xs font-semibold uppercase tracking-wider text-text-secondary'

  return (
    <Card hoverable={false}>
      <div className="flex items-center gap-2 border-b border-border pb-3">
        <Sliders className="h-5 w-5 text-primary" aria-hidden="true" />
        <h2 className="text-lg font-bold text-primary">Dashboard Preferences</h2>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <label htmlFor="prefTheme" className={labelClass}>
            Dashboard Theme
          </label>
          <select
            id="prefTheme"
            value={preferences.theme}
            onChange={(e) =>
              onChange('theme', e.target.value as AdminPreferenceState['theme'])
            }
            className={selectClass}
          >
            <option value="Light">Light</option>
            <option value="Dark">Dark</option>
            <option value="System">System</option>
          </select>
        </div>

        <div>
          <label htmlFor="prefDefaultPage" className={labelClass}>
            Default Dashboard Page
          </label>
          <select
            id="prefDefaultPage"
            value={preferences.defaultPage}
            onChange={(e) =>
              onChange(
                'defaultPage',
                e.target.value as AdminPreferenceState['defaultPage']
              )
            }
            className={selectClass}
          >
            <option value="Dashboard">Dashboard</option>
            <option value="Jobs">Jobs</option>
            <option value="Applications">Applications</option>
            <option value="Candidates">Candidates</option>
          </select>
        </div>

        <div>
          <label htmlFor="prefRows" className={labelClass}>
            Default Table Rows
          </label>
          <select
            id="prefRows"
            value={preferences.tableRows}
            onChange={(e) =>
              onChange(
                'tableRows',
                e.target.value as AdminPreferenceState['tableRows']
              )
            }
            className={selectClass}
          >
            <option value="10">10</option>
            <option value="25">25</option>
            <option value="50">50</option>
          </select>
          <p className="mt-1 text-xs text-text-secondary">
            Saved for paginated admin tables; existing lists do not have pagination yet.
          </p>
        </div>

        <div>
          <label htmlFor="prefSidebar" className={labelClass}>
            Sidebar
          </label>
          <select
            id="prefSidebar"
            value={preferences.sidebarMode}
            onChange={(e) =>
              onChange(
                'sidebarMode',
                e.target.value as AdminPreferenceState['sidebarMode']
              )
            }
            className={selectClass}
          >
            <option value="Expanded">Expanded</option>
            <option value="Collapsed">Collapsed</option>
          </select>
        </div>

        <div>
          <label htmlFor="prefLang" className={labelClass}>
            Language
          </label>
          <select
            id="prefLang"
            value={preferences.language}
            onChange={(e) =>
              onChange(
                'language',
                e.target.value as AdminPreferenceState['language']
              )
            }
            className={selectClass}
          >
            <option value="English">English</option>
          </select>
        </div>
      </div>
    </Card>
  )
}
