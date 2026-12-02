import { Link, NavLink, useNavigate } from 'react-router-dom'
import {
  Briefcase,
  Building2,
  ClipboardList,
  FileText,
  Globe,
  LayoutDashboard,
  LogOut,
  PlusCircle,
  Settings,
  Users,
  X,
} from 'lucide-react'
import { clearEmployerToken } from '../../services/api'

export interface EmployerSidebarProps {
  mobileOpen: boolean
  onCloseMobile: () => void
}

const NAV_ITEMS = [
  { label: 'Dashboard', to: '/employer/dashboard', icon: LayoutDashboard },
  { label: 'Company Profile', to: '/employer/profile', icon: Building2 },
  { label: 'Post a Job', to: '/employer/post-job', icon: PlusCircle },
  { label: 'Manage Jobs', to: '/employer/jobs', icon: Briefcase },
  { label: 'Applications', to: '/employer/applications', icon: FileText },
  { label: 'Find Candidates', to: '/employer/candidates', icon: Users },
  { label: 'Hiring Requirements', to: '/employer/requirements', icon: ClipboardList },
  { label: 'Account Settings', to: '/employer/settings', icon: Settings },
] as const

export function EmployerSidebar({
  mobileOpen,
  onCloseMobile,
}: EmployerSidebarProps) {
  const navigate = useNavigate()
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-secondary text-white'
        : 'text-white/80 hover:bg-white/10 hover:text-white'
    }`

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-primary p-5 text-white">
      <div>
        <div className="flex items-center justify-between border-b border-white/15 pb-4">
          <Link
            to="/"
            onClick={onCloseMobile}
            className="flex items-center gap-2.5 text-white"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/15">
              <Briefcase className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="text-base font-bold tracking-tight">
              ADNV Enterprises
            </span>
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

        <nav aria-label="Employer dashboard navigation" className="mt-6 space-y-1">
          {NAV_ITEMS.map(({ label, to, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onCloseMobile}
              className={linkClass}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}

          <div className="my-4 border-t border-white/15 pt-4">
            <Link
              to="/"
              onClick={onCloseMobile}
              className="flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium text-white/80 transition-colors hover:bg-white/10 hover:text-white"
            >
              <Globe className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Back to Website</span>
            </Link>
          </div>
        </nav>
      </div>

      <div className="border-t border-white/15 pt-4">
        <button
          type="button"
          onClick={() => {
            clearEmployerToken()
            onCloseMobile()
            navigate('/login?account=employer')
          }}
          className="flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium text-white/80 transition-colors hover:bg-white/10 hover:text-white"
        >
          <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  )

  return (
    <>
      <aside className="hidden w-64 shrink-0 lg:block">{sidebarContent}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw]">{sidebarContent}</aside>
        </div>
      )}
    </>
  )
}
