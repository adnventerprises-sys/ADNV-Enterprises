import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Bookmark,
  Briefcase,
  Calendar,
  FileText,
  Inbox,
  Search,
  UserCheck,
} from 'lucide-react'
import { Badge, Button, Card } from '../../components/ui'
import { getCandidateDashboard, type CandidateDashboardSummary } from '../../services/candidateDashboard'
import { listPublicJobs } from '../../services/publicJobs'
import type { Job } from '../../types/job'

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'The dashboard could not be loaded.'
}

export function CandidateDashboard() {
  const [summary, setSummary] = useState<CandidateDashboardSummary>()
  const [recommendedJobs, setRecommendedJobs] = useState<Job[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string>()

  useEffect(() => {
    const controller = new AbortController()
    void Promise.all([
      getCandidateDashboard(controller.signal),
      listPublicJobs({ sortBy: 'featured', page: 1, pageSize: 3 }, controller.signal),
    ])
      .then(([dashboard, jobs]) => {
        if (controller.signal.aborted) return
        setSummary(dashboard)
        setRecommendedJobs(jobs.jobs)
      })
      .catch((requestError: unknown) => {
        if (!controller.signal.aborted) setError(getErrorMessage(requestError))
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false)
      })
    return () => controller.abort()
  }, [])

  const todayFormatted = new Date().toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })

  const summaryCards = [
    {
      label: 'Profile Status',
      value: summary?.profileStatus ?? '—',
      icon: UserCheck,
      accent: false,
    },
    {
      label: 'Available Jobs',
      value: summary ? String(summary.availableJobs) : '—',
      icon: Briefcase,
      accent: true,
    },
    {
      label: 'Applications',
      value: summary ? String(summary.totalApplications) : '—',
      icon: FileText,
      accent: false,
    },
    {
      label: 'Saved Jobs',
      value: summary ? String(summary.savedJobs) : '—',
      icon: Bookmark,
      accent: true,
    },
  ] as const

  const quickActions = [
    {
      title: 'Complete Your Profile',
      description: 'Review your candidate profile details and qualifications.',
      to: '/candidate/profile',
      icon: UserCheck,
    },
    {
      title: 'Browse Jobs',
      description: 'Explore current openings from the ADNV job listings.',
      to: '/jobs',
      icon: Search,
    },
    {
      title: 'Recent Activity',
      description: 'See the latest application updates on your dashboard.',
      to: '/candidate/dashboard#recent-applications',
      icon: FileText,
    },
  ] as const

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <Card hoverable={false} className="bg-surface">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <Badge variant="primary">
                {isLoading ? 'Loading profile' : summary?.profileStatus ?? 'Profile unavailable'}
              </Badge>
              <span className="inline-flex items-center gap-1.5 text-xs text-text-secondary">
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                {todayFormatted}
              </span>
            </div>
            <h1 className="text-2xl font-bold text-primary sm:text-3xl">
              Welcome{summary?.candidateName ? `, ${summary.candidateName}` : ' to Your Candidate Dashboard'}
            </h1>
            <p className="mt-1.5 text-sm text-text-secondary sm:text-base">
              Track your profile, applications, and current job opportunities.
            </p>
          </div>
        </div>
      </Card>

      {error && (
        <Card id="recent-applications" hoverable={false}>
          <p role="alert" className="text-sm text-error">
            Candidate dashboard data could not be loaded: {error}
          </p>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {summaryCards.map(({ label, value, icon: Icon, accent }) => (
          <Card key={label} hoverable={false} className="flex items-center gap-4">
            <span
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
                accent ? 'bg-accent/15 text-accent' : 'bg-primary/10 text-primary'
              }`}
            >
              <Icon className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
                {label}
              </p>
              <p className="mt-1 text-lg font-bold text-primary">
                {isLoading ? '…' : value}
              </p>
            </div>
          </Card>
        ))}
      </div>

      <div>
        <h2 className="text-lg font-bold text-primary sm:text-xl">Quick Actions</h2>
        <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-3">
          {quickActions.map(({ title, description, to, icon: Icon }) => (
            <Link key={title} to={to} className="block">
              <Card className="flex h-full flex-col justify-between">
                <div>
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-secondary/10 text-secondary">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-3 text-base font-bold text-primary">{title}</h3>
                  <p className="mt-1.5 text-sm text-text-secondary">{description}</p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-secondary">
                  Open <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </Card>
            </Link>
          ))}
        </div>
      </div>

      <div>
        <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-primary sm:text-xl">Current Job Opportunities</h2>
            <p className="text-xs text-text-secondary">
              Active roles from the live job listings.
            </p>
          </div>
          <Link to="/jobs">
            <Button variant="outline" size="sm">
              <span>View All Jobs</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </Link>
        </div>

        {isLoading ? (
          <Card hoverable={false} className="mt-4 py-10 text-center text-sm text-text-secondary">
            Loading current jobs...
          </Card>
        ) : recommendedJobs.length > 0 ? (
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            {recommendedJobs.map((job) => (
              <Link key={job.id} to={`/jobs/${job.id}`}>
                <Card className="h-full">
                  <p className="text-sm font-bold text-primary">{job.title}</p>
                  <p className="mt-1 text-sm text-text-dark">{job.companyLabel}</p>
                  <p className="mt-2 text-xs text-text-secondary">
                    {job.location} · {job.jobType}
                  </p>
                  <p className="mt-2 text-xs font-semibold text-secondary">{job.salary}</p>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <Card hoverable={false} className="mt-4 py-10 text-center text-sm text-text-secondary">
            No active jobs are available right now.
          </Card>
        )}
      </div>

      <Card hoverable={false}>
        <h2 className="text-lg font-bold text-primary">Recent Application Activity</h2>
        {isLoading ? (
          <p className="mt-3 text-sm text-text-secondary">Loading your applications...</p>
        ) : summary?.recentApplications.length ? (
          <ul className="mt-4 divide-y divide-border">
            {summary.recentApplications.map((application) => (
              <li key={application.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-semibold text-primary">{application.jobTitle}</p>
                  <p className="text-xs text-text-secondary">
                    {application.companyName} · {application.location} · Applied{' '}
                    {new Date(application.appliedAt).toLocaleDateString('en-IN')}
                  </p>
                </div>
                <Badge variant="neutral">{application.status}</Badge>
              </li>
            ))}
          </ul>
        ) : (
          <div className="py-8 text-center">
            <Inbox className="mx-auto h-10 w-10 text-text-secondary" aria-hidden="true" />
            <p className="mt-3 text-sm font-semibold text-primary">No applications yet</p>
            <p className="mt-1 text-sm text-text-secondary">
              Applications submitted while signed in to your candidate account will appear here.
            </p>
          </div>
        )}
      </Card>
    </div>
  )
}
