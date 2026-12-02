import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { EmployerHeader } from '../components/employer/EmployerHeader'
import { EmployerSidebar } from '../components/employer/EmployerSidebar'

export function EmployerDashboardLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="flex min-h-screen bg-background">
      <EmployerSidebar
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <EmployerHeader onOpenMobile={() => setMobileOpen(true)} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
