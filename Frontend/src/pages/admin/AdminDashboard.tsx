import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Briefcase,
  Building2,
  ClipboardList,
  FileText,
  Inbox,
  Mail,
  PlusCircle,
  RefreshCw,
  Users,
} from 'lucide-react'
import { Badge, Button, Card } from '../../components/ui'
import {
  getAdminDashboard,
  type AdminDashboardData,
} from '../../services/adminDashboard'

const STAT_CARDS = [
  { label: 'Total Candidates', metric: 'totalCandidates', icon: Users, accent: false },
  { label: 'Total Employers', metric: 'totalEmployers', icon: Building2, accent: true },
  {
    label: 'Active Job Postings',
    metric: 'activeJobPostings',
    icon: Briefcase,
    accent: false,
  },
  {
    label: 'Total Applications',
    metric: 'totalApplications',
    icon: FileText,
    accent: true,
  },
  {
    label: 'Pending Hiring Requirements',
    metric: 'pendingHiringRequirements',
    icon: ClipboardList,
    accent: false,
  },
  { label: 'Contact Enquiries', metric: 'totalEnquiries', icon: Mail, accent: true },
] as const

const WORKFLOW_STEPS = [
  {
    label: 'Candidate Registration',
    metric: 'candidateRegistrations',
    to: '/admin/candidates',
    detail: '',
  },
  {
    label: 'Employer Registration',
    metric: 'employerRegistrations',
    to: '/admin/employers',
    detail: '',
  },
  { label: 'Job Posting', metric: 'jobPostings', to: '/admin/jobs', detail: '' },
  {
    label: 'Candidate Applications',
    metric: 'candidateApplications',
    to: '/admin/applications',
    detail: '',
  },
  {
    label: 'Application Review',
    metric: 'applicationReview',
    to: '/admin/applications',
    detail: 'New and under review',
  },
  {
    label: 'Interview Coordination',
    metric: 'interviewCoordination',
    to: '/admin/applications',
    detail: 'Interview scheduled',
  },
  {
    label: 'Hiring Completion',
    metric: 'hiringCompletion',
    to: '/admin/requirements',
    detail: 'Completed requirements',
  },
] as const satisfies ReadonlyArray<{
  label: string
  metric: keyof AdminDashboardData['pipeline']
  to: string
  detail: string
}>

const QUICK_ACTIONS = [
  {
    title: 'Add New Job',
    description: 'Post or update job listings for the main portal.',
    to: '/admin/jobs',
    icon: PlusCircle,
  },
  {
    title: 'Manage Candidates',
    description: 'View and coordinate candidate records.',
    to: '/admin/candidates',
    icon: Users,
  },
  {
    title: 'Manage Employers',
    description: 'Review employer profiles and accounts.',
    to: '/admin/employers',
    icon: Building2,
  },
  {
    title: 'Review Applications',
    description: 'Track candidate applications across openings.',
    to: '/admin/applications',
    icon: FileText,
  },
  {
    title: 'View Hiring Requirements',
    description: 'Review submitted employer hiring requirements.',
    to: '/admin/requirements',
    icon: ClipboardList,
  },
  {
    title: 'View Contact Enquiries',
    description: 'Review general, candidate, and employer enquiries.',
    to: '/admin/enquiries',
    icon: Mail,
  },
] as const

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : 'Dashboard information could not be loaded. Please try again.'
}

function formatEnvironment(environment: string): string {
  return environment.charAt(0).toUpperCase() + environment.slice(1)
}

export function AdminDashboard() {
  const [dashboard, setDashboard] = useState<AdminDashboardData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [refreshCount, setRefreshCount] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    setIsLoading(true)
    setError(null)

    getAdminDashboard(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setDashboard(data)
      })
      .catch((requestError: unknown) => {
        if (!controller.signal.aborted) {
          setDashboard(null)
          setError(getErrorMessage(requestError))
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false)
      })

    return () => controller.abort()
  }, [refreshCount])

  const refreshDashboard = () => {
    setDashboard(null)
    setRefreshCount((count) => count + 1)
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      {/* Welcome Section */}
      <Card hoverable={false} className="bg-surface">
        <Badge variant="primary" className="mb-3">
          {dashboard
            ? 'Live dashboard data from the admin API and database.'
            : isLoading
              ? 'Connecting to the admin API and database…'
              : 'Dashboard data is currently unavailable.'}
        </Badge>
        <h1 className="text-2xl font-bold text-primary sm:text-3xl">
          Welcome to ADNV Admin Panel
        </h1>
        <p className="mt-1.5 text-sm text-text-secondary sm:text-base">
          Manage recruitment operations, job postings, candidate activities and employer
          requirements from one centralized dashboard.
        </p>
      </Card>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-accent/40 bg-accent/10 p-3 text-sm text-text-dark"
        >
          Dashboard information could not be loaded: {error}
        </div>
      )}

      {/* Dashboard Statistics */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-primary sm:text-xl">
            Recruitment Snapshot
          </h2>
          <Button
            variant="outline"
            size="sm"
            isLoading={isLoading}
            onClick={refreshDashboard}
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Refresh Data
          </Button>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {STAT_CARDS.map(({ label, metric, icon: Icon, accent }) => (
            <Card key={label} className="flex items-center gap-4">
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
                <p className="mt-1 text-base font-bold text-primary">
                  {dashboard
                    ? dashboard.summary[metric].toLocaleString()
                    : isLoading
                      ? 'Loading…'
                      : '—'}
                </p>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-lg font-bold text-primary sm:text-xl">Quick Actions</h2>
        <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {QUICK_ACTIONS.map(({ title, description, to, icon: Icon }) => (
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

      {/* Recruitment Overview */}
      <Card hoverable={false}>
        <h2 className="text-lg font-bold text-primary">Recruitment Pipeline</h2>
        <p className="mt-1 text-sm text-text-secondary">
          Live totals by registration, application, interview, and completed hiring
          requirement stages.
        </p>
        <ol className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-7">
          {WORKFLOW_STEPS.map(({ label, metric, to, detail }, index) => (
            <li
              key={label}
              className="rounded-xl border border-border bg-background/60"
            >
              <Link
                to={to}
                className="flex h-full items-center gap-3 p-3.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary lg:flex-col lg:text-center"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
                  {index + 1}
                </span>
                <span className="text-xs font-semibold text-text-dark">{label}</span>
                <span className="text-sm font-bold text-secondary">
                  {dashboard
                    ? dashboard.pipeline[metric].toLocaleString()
                    : isLoading
                      ? '…'
                      : '—'}
                </span>
                {detail && (
                  <span className="text-[10px] text-text-secondary">{detail}</span>
                )}
              </Link>
            </li>
          ))}
        </ol>
      </Card>

      {/* Recent Activities */}
      <Card hoverable={false}>
        <div>
          <h2 className="text-lg font-bold text-primary">Recent Activity</h2>
          <p className="mt-1 text-sm text-text-secondary">
            Latest registrations, job postings, applications, requirements, and enquiries.
          </p>
        </div>
        {dashboard?.recentActivity.length ? (
          <ul className="mt-5 divide-y divide-border">
            {dashboard.recentActivity.map((activity) => (
              <li key={activity.id} className="py-3 first:pt-0 last:pb-0">
                <Link
                  to={activity.href}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-md text-sm hover:text-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
                >
                  <span className="font-semibold text-text-dark">
                    {activity.description}
                  </span>
                  <span className="inline-flex items-center gap-2 text-xs text-text-secondary">
                    <time dateTime={activity.occurredAt}>
                      {new Date(activity.occurredAt).toLocaleString()}
                    </time>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="py-10 text-center">
            <Inbox
              className="mx-auto h-10 w-10 text-text-secondary"
              aria-hidden="true"
            />
            <h3 className="mt-3 text-base font-bold text-primary">
              {isLoading ? 'Loading recent activity…' : 'No Recent Activity'}
            </h3>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-text-secondary">
              {error
                ? 'Activity will appear when dashboard data is available.'
                : 'New registrations, postings, applications, and submissions will appear here.'}
            </p>
          </div>
        )}
      </Card>

      {/* System Information */}
      <Card hoverable={false}>
        <h2 className="border-b border-border pb-3 text-base font-bold text-primary">
          System Information
        </h2>
        <dl className="mt-4 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
              Website
            </dt>
            <dd className="mt-1 font-semibold text-primary">ADNV Enterprises</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
              Portal
            </dt>
            <dd className="mt-1 font-semibold text-primary">Administration</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
              Environment
            </dt>
            <dd className="mt-1 font-semibold text-primary">
              {dashboard
                ? formatEnvironment(dashboard.systemInfo.environment)
                : isLoading
                  ? 'Checking…'
                  : 'Unavailable'}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
              Backend Status
            </dt>
            <dd
              className={`mt-1 font-semibold ${
                dashboard ? 'text-secondary' : 'text-accent'
              }`}
            >
              {dashboard?.systemInfo.backendStatus ?? (isLoading ? 'Checking…' : 'Unavailable')}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
              Database Status
            </dt>
            <dd
              className={`mt-1 font-semibold ${
                dashboard ? 'text-secondary' : 'text-accent'
              }`}
            >
              {dashboard?.systemInfo.databaseStatus ?? (isLoading ? 'Checking…' : 'Unknown')}
            </dd>
          </div>
        </dl>
      </Card>
    </div>
  )
}
