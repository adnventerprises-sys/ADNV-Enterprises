import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { CandidateHeader } from '../components/candidate/CandidateHeader'
import { CandidateSidebar } from '../components/candidate/CandidateSidebar'

export function CandidateDashboardLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="flex min-h-screen bg-background">
      <CandidateSidebar
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <CandidateHeader onOpenMobile={() => setMobileOpen(true)} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
