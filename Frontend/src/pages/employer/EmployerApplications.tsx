import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Calendar, CheckCircle2, Clock, FileText, Search, Users } from 'lucide-react'
import {
  ApplicationDetailsModal,
  type EmployerApplicationRecord,
  type EmployerApplicationStatus,
} from '../../components/employer/ApplicationDetailsModal'
import { Badge, Button, Card } from '../../components/ui'

const INDUSTRY_OPTIONS = [
  'Pharmaceutical',
  'Chemical',
  'Manufacturing',
  'BPO',
  'HR & Corporate',
  'Other',
] as const

const STATUS_OPTIONS: EmployerApplicationStatus[] = [
  'New',
  'Under Review',
  'Shortlisted',
  'Interview Scheduled',
  'Selected',
  'Rejected',
]

const EXPERIENCE_OPTIONS = [
  'Fresher',
  '0–1 Year',
  '1–3 Years',
  '3–5 Years',
  '5+ Years',
] as const

export function EmployerApplications() {
  // Frontend-only: no real candidate applications exist yet
  const applications: EmployerApplicationRecord[] = []

  const [candidateSearch, setCandidateSearch] = useState('')
  const [jobSearch, setJobSearch] = useState('')
  const [industry, setIndustry] = useState('')
  const [status, setStatus] = useState('')
  const [experience, setExperience] = useState('')
  const [location, setLocation] = useState('')
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest')
  const [selectedApplication, setSelectedApplication] =
    useState<EmployerApplicationRecord | null>(null)

  const filteredApplications = useMemo(() => {
    const cQ = candidateSearch.trim().toLowerCase()
    const jQ = jobSearch.trim().toLowerCase()
    const locQ = location.trim().toLowerCase()

    const filtered = applications.filter((app) => {
      return (
        (!cQ || app.candidateName.toLowerCase().includes(cQ)) &&
        (!jQ || app.appliedJob.toLowerCase().includes(jQ)) &&
        (!industry || app.industry === industry) &&
        (!status || app.status === status) &&
        (!experience || app.experience === experience) &&
        (!locQ || app.location.toLowerCase().includes(locQ))
      )
    })

    return [...filtered].sort((a, b) => {
      const timeA = Date.parse(a.appliedDate) || 0
      const timeB = Date.parse(b.appliedDate) || 0
      return sortOrder === 'newest' ? timeB - timeA : timeA - timeB
    })
  }, [
    applications,
    candidateSearch,
    jobSearch,
    industry,
    status,
    experience,
    location,
    sortOrder,
  ])

  const statCards = [
    { label: 'Total Applications', value: 'Not Connected', icon: FileText },
    { label: 'Under Review', value: 'Not Connected', icon: Clock },
    { label: 'Shortlisted', value: 'Not Connected', icon: CheckCircle2 },
    { label: 'Interviews Scheduled', value: 'Not Connected', icon: Calendar },
  ] as const

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header */}
      <Card hoverable={false}>
        <h1 className="text-2xl font-bold text-primary">Applications Management</h1>
        <p className="mt-1 text-sm text-text-secondary">
          Review and manage applications received for your job openings.
        </p>
        <p className="mt-3 text-xs font-medium text-text-secondary">
          Application management is in demo mode. Backend integration is required to
          receive and manage real candidate applications.
        </p>
      </Card>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map(({ label, value, icon: Icon }) => (
          <Card key={label} hoverable={false} className="flex items-center gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
                {label}
              </p>
              <p className="mt-1 text-base font-bold text-primary">{value}</p>
            </div>
          </Card>
        ))}
      </div>

      {/* Search & Filters */}
      <Card hoverable={false} className="space-y-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary"
              aria-hidden="true"
            />
            <input
              type="text"
              value={candidateSearch}
              onChange={(e) => setCandidateSearch(e.target.value)}
              placeholder="Search by Candidate Name"
              aria-label="Search by Candidate Name"
              className="h-10 w-full rounded-lg border border-border bg-surface pl-9 pr-3 text-sm text-text-dark"
            />
          </div>

          <input
            type="text"
            value={jobSearch}
            onChange={(e) => setJobSearch(e.target.value)}
            placeholder="Search by Job Title"
            aria-label="Search by Job Title"
            className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-dark"
          />

          <select
            value={industry}
            onChange={(e) => setIndustry(e.target.value)}
            aria-label="Filter by Industry"
            className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-dark"
          >
            <option value="">All Industries</option>
            {INDUSTRY_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            aria-label="Filter by Application Status"
            className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-dark"
          >
            <option value="">All Statuses</option>
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <select
            value={experience}
            onChange={(e) => setExperience(e.target.value)}
            aria-label="Filter by Experience"
            className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-dark"
          >
            <option value="">All Experience Levels</option>
            {EXPERIENCE_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>

          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Filter by Location"
            aria-label="Filter by Location"
            className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-dark"
          />

          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value as 'newest' | 'oldest')}
            aria-label="Sort applications"
            className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-dark"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
          </select>
        </div>
      </Card>

      {/* Applications Table or Empty State */}
      {filteredApplications.length > 0 ? (
        <Card hoverable={false} className="overflow-x-auto p-0">
          <table className="w-full min-w-[800px] text-left text-sm">
            <thead className="border-b border-border bg-background/70 text-xs font-semibold uppercase tracking-wider text-text-secondary">
              <tr>
                <th className="px-4 py-3.5">Candidate Name</th>
                <th className="px-4 py-3.5">Applied Job</th>
                <th className="px-4 py-3.5">Industry</th>
                <th className="px-4 py-3.5">Experience</th>
                <th className="px-4 py-3.5">Qualification</th>
                <th className="px-4 py-3.5">Application Date</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredApplications.map((app) => (
                <tr key={app.id}>
                  <td className="px-4 py-3.5 font-semibold text-primary">
                    {app.candidateName}
                  </td>
                  <td className="px-4 py-3.5">{app.appliedJob}</td>
                  <td className="px-4 py-3.5">{app.industry}</td>
                  <td className="px-4 py-3.5">{app.experience}</td>
                  <td className="px-4 py-3.5">{app.qualification}</td>
                  <td className="px-4 py-3.5">{app.appliedDate}</td>
                  <td className="px-4 py-3.5">
                    <Badge variant="neutral">{app.status}</Badge>
                  </td>
                  <td className="px-4 py-3.5">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedApplication(app)}
                    >
                      View Application
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      ) : (
        <Card hoverable={false} className="py-14 text-center">
          <Users className="mx-auto h-12 w-12 text-text-secondary" aria-hidden="true" />
          <h2 className="mt-4 text-xl font-bold text-primary">
            No Candidate Applications Available
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-text-secondary">
            Candidate applications will appear here once the employer account and
            application backend are connected.
          </p>
          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link to="/employer/dashboard">
              <Button variant="primary" size="md">
                Back to Dashboard
              </Button>
            </Link>
            <Link to="/employer/jobs">
              <Button variant="outline" size="md">
                Manage Jobs
              </Button>
            </Link>
          </div>
        </Card>
      )}

      <ApplicationDetailsModal
        application={selectedApplication}
        onClose={() => setSelectedApplication(null)}
      />
    </div>
  )
}
