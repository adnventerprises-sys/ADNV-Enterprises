import { useEffect, useRef, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { AdminHeader } from '../components/admin/AdminHeader'
import { AdminSidebar } from '../components/admin/AdminSidebar'
import { getAdminSettings, type AdminPreferenceSettings } from '../services/adminSettings'
import { getAdminToken } from '../services/api'

const DEFAULT_PREFERENCES: AdminPreferenceSettings = {
  theme: 'Light',
  defaultPage: 'Dashboard',
  tableRows: 10,
  sidebarMode: 'Expanded',
  language: 'English',
}

const DEFAULT_PAGE_PATHS: Record<AdminPreferenceSettings['defaultPage'], string> = {
  Dashboard: '/admin/dashboard',
  Jobs: '/admin/jobs',
  Applications: '/admin/applications',
  Candidates: '/admin/candidates',
}

export function AdminDashboardLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const [preferences, setPreferences] = useState<AdminPreferenceSettings | null>(null)
  const [adminName, setAdminName] = useState('Admin')
  const [preferencesError, setPreferencesError] = useState<string>()
  const location = useLocation()
  const navigate = useNavigate()
  const landingPageApplied = useRef(false)

  useEffect(() => {
    if (!getAdminToken()) return

    const controller = new AbortController()
    let active = true
    getAdminSettings(controller.signal)
      .then((settings) => {
        if (!active) return
        setPreferences(settings.preferences)
        setCollapsed(settings.preferences.sidebarMode === 'Collapsed')
        setAdminName(settings.profile.fullName)
      })
      .catch((error: unknown) => {
        if (active) {
          setPreferencesError(
            error instanceof Error
              ? `Dashboard preferences could not be loaded: ${error.message}`
              : 'Dashboard preferences could not be loaded.',
          )
        }
      })

    const handleSettingsUpdated = (event: Event) => {
      const { preferences: updatedPreferences } = (
        event as CustomEvent<{ preferences: AdminPreferenceSettings }>
      ).detail
      setPreferences(updatedPreferences)
      setCollapsed(updatedPreferences.sidebarMode === 'Collapsed')
      setPreferencesError(undefined)
    }
    const handleProfileUpdated = (event: Event) => {
      const { fullName } = (event as CustomEvent<{ fullName: string }>).detail
      setAdminName(fullName)
    }
    window.addEventListener('adnv:admin-settings-updated', handleSettingsUpdated)
    window.addEventListener('adnv:admin-profile-updated', handleProfileUpdated)

    return () => {
      active = false
      controller.abort()
      window.removeEventListener('adnv:admin-settings-updated', handleSettingsUpdated)
      window.removeEventListener('adnv:admin-profile-updated', handleProfileUpdated)
    }
  }, [])

  useEffect(() => {
    const theme = preferences?.theme ?? DEFAULT_PREFERENCES.theme
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const applyTheme = () => {
      const isDark = theme === 'Dark' || (theme === 'System' && media.matches)
      document.documentElement.dataset.adminTheme = isDark ? 'dark' : 'light'
    }
    applyTheme()
    if (theme === 'System') media.addEventListener('change', applyTheme)
    return () => media.removeEventListener('change', applyTheme)
  }, [preferences?.theme])

  useEffect(() => {
    if (
      !preferences ||
      landingPageApplied.current ||
      (location.pathname !== '/admin' && location.pathname !== '/admin/dashboard')
    ) {
      return
    }
    landingPageApplied.current = true
    const target = DEFAULT_PAGE_PATHS[preferences.defaultPage]
    if (target !== location.pathname) navigate(target, { replace: true })
  }, [location.pathname, navigate, preferences])

  return (
    <div id="admin-dashboard" className="flex min-h-screen bg-background">
      <AdminSidebar
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        collapsed={collapsed}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <AdminHeader
          onOpenMobile={() => setMobileOpen(true)}
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed((prev) => !prev)}
          adminName={adminName}
        />
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {preferencesError && (
            <div role="alert" className="mb-4 rounded-lg border border-accent/40 bg-accent/10 p-3 text-sm text-text-dark">
              {preferencesError}
            </div>
          )}
          <Outlet />
        </main>
      </div>
    </div>
  )
}
