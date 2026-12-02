import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  FileText,
  Inbox,
  PlusCircle,
} from 'lucide-react'
import { Badge, Card } from '../../components/ui'
import { getEmployerJobs } from '../../services/employerJobs'
import type { AdminJobRecord } from '../../services/adminJobs'

const QUICK_ACTIONS = [
  {
    title: 'Post a New Job',
    description: 'Create a new job requirement for candidates to explore.',
    to: '/employer/post-job',
    icon: PlusCircle,
  },
  {
    title: 'Manage Jobs',
    description: 'Review and update your organization’s job listings.',
    to: '/employer/jobs',
    icon: Briefcase,
  },
  {
    title: 'View Applications',
    description: 'Review candidate applications once backend integration is active.',
    to: '/employer/applications',
    icon: FileText,
  },
  {
    title: 'Edit Company Profile',
    description: 'Maintain your company details and hiring preferences.',
    to: '/employer/profile',
    icon: Building2,
  },
] as const

const HIRING_WORKFLOW = [
  'Create Company Profile',
  'Post Job Requirements',
  'Receive Applications',
  'Review Candidates',
  'Coordinate Interviews',
] as const

export function EmployerDashboard() {
  const [jobs, setJobs] = useState<AdminJobRecord[]>([])
  const [isLoadingJobs, setIsLoadingJobs] = useState(true)
  const [jobsError, setJobsError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    getEmployerJobs(controller.signal)
      .then(setJobs)
      .catch((requestError: unknown) => {
        if (!controller.signal.aborted) {
          setJobsError(
            requestError instanceof Error
              ? requestError.message
              : 'Your job statistics could not be loaded.',
          )
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoadingJobs(false)
      })
    return () => controller.abort()
  }, [])

  const statCards = [
    {
      label: 'Total Jobs',
      value: isLoadingJobs ? '—' : jobs.length,
      icon: Briefcase,
      accent: false,
    },
    {
      label: 'Active Jobs',
      value: isLoadingJobs ? '—' : jobs.filter((job) => job.status === 'Active').length,
      icon: CheckCircle2,
      accent: true,
    },
    {
      label: 'Total Applications',
      value: isLoadingJobs
        ? '—'
        : jobs.reduce((total, job) => total + job.applicationsCount, 0),
      icon: FileText,
      accent: false,
    },
    {
      label: 'Pending Review',
      value: isLoadingJobs
        ? '—'
        : jobs.filter((job) => job.status === 'Pending Review').length,
      icon: Calendar,
      accent: true,
    },
  ] as const

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      {/* Welcome Section */}
      <Card hoverable={false} className="bg-surface">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <Badge variant="primary" className="mb-2">
              Employer Portal
            </Badge>
            <h1 className="text-2xl font-bold text-primary sm:text-3xl">
              Welcome to your employer dashboard
            </h1>
            <p className="mt-1.5 text-sm text-text-secondary sm:text-base">
              Manage your recruitment activities from one place.
            </p>
          </div>
        </div>
      </Card>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map(({ label, value, icon: Icon, accent }) => (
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
              <p className="mt-1 text-base font-bold text-primary">{value}</p>
            </div>
            {jobsError && (
              <Card hoverable={false}>
                <p role="alert" className="text-sm text-error">{jobsError}</p>
              </Card>
            )}
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-lg font-bold text-primary sm:text-xl">Quick Actions</h2>
        <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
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

      {/* Hiring Overview */}
      <Card hoverable={false}>
        <h2 className="text-lg font-bold text-primary">Hiring Overview</h2>
        <p className="mt-1 text-sm text-text-secondary">
          Standard recruitment workflow supported through the ADNV Enterprises portal.
        </p>
        <ol className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-5">
          {HIRING_WORKFLOW.map((step, index) => (
            <li
              key={step}
              className="flex items-center gap-3 rounded-xl border border-border bg-background/60 p-4 sm:flex-col sm:text-center"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
                {index + 1}
              </span>
              <span className="text-sm font-semibold text-text-dark">{step}</span>
            </li>
          ))}
        </ol>
      </Card>

      {/* Recent Activity */}
      <Card hoverable={false} className="py-10 text-center">
        <Inbox className="mx-auto h-10 w-10 text-text-secondary" aria-hidden="true" />
        <h2 className="mt-3 text-lg font-bold text-primary">
          {isLoadingJobs
            ? 'Loading your job activity…'
            : jobs.length === 0
              ? 'No job postings yet.'
              : `${jobs.length} job posting${jobs.length === 1 ? '' : 's'} in your account.`}
        </h2>
        <p className="mx-auto mt-1.5 max-w-md text-sm text-text-secondary">
          New submissions stay pending until an administrator reviews and activates them.
        </p>
      </Card>
    </div>
  )
}
