import { Building2, Menu } from 'lucide-react'

export interface EmployerHeaderProps {
  onOpenMobile: () => void
}

export function EmployerHeader({ onOpenMobile }: EmployerHeaderProps) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-surface px-4 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobile}
          aria-label="Open navigation menu"
          className="inline-flex items-center justify-center rounded-lg border border-border p-2 text-text-dark hover:bg-background lg:hidden"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>
        <span className="hidden text-sm font-medium text-text-secondary sm:inline">
          Employer Portal
        </span>
      </div>

      <div className="flex items-center gap-2.5">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Building2 className="h-4 w-4" aria-hidden="true" />
        </span>
        <span className="text-sm font-semibold text-text-dark">Employer Account</span>
      </div>
    </header>
  )
}
