import { Link, NavLink } from 'react-router-dom'
import { clearAdminToken } from '../../services/api'
import {
  BarChart3,
  Briefcase,
  Building2,
  ClipboardList,
  Factory,
  FileText,
  Globe,
  Layers,
  LayoutDashboard,
  LogOut,
  Mail,
  Settings,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react'

export interface AdminSidebarProps {
  mobileOpen: boolean
  onCloseMobile: () => void
  collapsed?: boolean
}

const NAV_ITEMS = [
  { label: 'Dashboard', to: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Manage Jobs', to: '/admin/jobs', icon: Briefcase },
  { label: 'Manage Candidates', to: '/admin/candidates', icon: Users },
  { label: 'Manage Employers', to: '/admin/employers', icon: Building2 },
  { label: 'Applications', to: '/admin/applications', icon: FileText },
  { label: 'Industries', to: '/admin/industries', icon: Factory },
  { label: 'Services', to: '/admin/services', icon: Layers },
  { label: 'Hiring Requirements', to: '/admin/requirements', icon: ClipboardList },
  { label: 'Contact Enquiries', to: '/admin/enquiries', icon: Mail },
  { label: 'Reports & Analytics', to: '/admin/reports', icon: BarChart3 },
  { label: 'Account Settings', to: '/admin/settings', icon: Settings },
] as const

export function AdminSidebar({
  mobileOpen,
  onCloseMobile,
  collapsed = false,
}: AdminSidebarProps) {
  const handleLogout = () => {
    clearAdminToken()
    document.documentElement.removeAttribute('data-admin-theme')
    window.location.assign('/admin/login')
  }

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-secondary text-white'
        : 'text-white/80 hover:bg-white/10 hover:text-white'
    } ${collapsed ? 'justify-center px-2' : ''}`

  const renderSidebarContent = (isCollapsed: boolean) => (
    <div className="flex h-full flex-col justify-between overflow-y-auto bg-primary p-4 text-white">
      <div>
        <div className="flex items-center justify-between border-b border-white/15 pb-4">
          <Link
            to="/admin/dashboard"
            onClick={onCloseMobile}
            className="flex items-center gap-2.5 text-white"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/15">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            {!isCollapsed && (
              <span className="text-base font-bold tracking-tight">
                ADNV Admin
              </span>
            )}
          </Link>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close sidebar"
            className="rounded-lg p-1.5 text-white/80 hover:bg-white/10 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav aria-label="Admin navigation" className="mt-5 space-y-1">
          {NAV_ITEMS.map(({ label, to, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              title={isCollapsed ? label : undefined}
              onClick={onCloseMobile}
              className={linkClass}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              {!isCollapsed && <span>{label}</span>}
            </NavLink>
          ))}

          <div className="my-4 border-t border-white/15 pt-4">
            <Link
              to="/"
              title={isCollapsed ? 'Back to Website' : undefined}
              onClick={onCloseMobile}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-white/80 transition-colors hover:bg-white/10 hover:text-white ${
                isCollapsed ? 'justify-center px-2' : ''
              }`}
            >
              <Globe className="h-4 w-4 shrink-0" aria-hidden="true" />
              {!isCollapsed && <span>Back to Website</span>}
            </Link>
          </div>
        </nav>
      </div>

      <div className="border-t border-white/15 pt-4">
        <button
          type="button"
          title={isCollapsed ? 'Logout' : undefined}
          onClick={handleLogout}
          className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-white/80 transition-colors hover:bg-white/10 hover:text-white ${
            isCollapsed ? 'justify-center px-2' : ''
          }`}
        >
          <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
          {!isCollapsed && <span>Logout</span>}
        </button>
      </div>
    </div>
  )

  return (
    <>
      <aside
        className={`hidden shrink-0 transition-all duration-200 lg:block ${
          collapsed ? 'w-20' : 'w-64'
        }`}
      >
        {renderSidebarContent(collapsed)}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw]">
            {renderSidebarContent(false)}
          </aside>
        </div>
      )}
    </>
  )
}
