import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { CheckCircle2, Clock, Search, UserPlus, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { AdminCandidateDetailsModal } from '../../components/admin/AdminCandidateDetailsModal'
import { Badge, Button, Card } from '../../components/ui'
import {
  getAdminCandidates,
  getAdminCandidateStatistics,
  updateAdminCandidateStatus,
  type AdminCandidateRecord,
  type AdminCandidateStatus,
  type AdminCandidateStatistics,
} from '../../services/adminCandidates'

const INDUSTRY_OPTIONS = [
  'Pharmaceutical',
  'Chemical',
  'Manufacturing',
  'BPO',
  'HR & Corporate',
  'Other',
] as const

const EXPERIENCE_OPTIONS = [
  'Fresher',
  'Experienced',
] as const

const STATUS_OPTIONS: AdminCandidateStatus[] = [
  'Active',
  'Inactive',
  'Pending Verification',
  'Profile Incomplete',
  'Suspended',
]

const EMPTY_STATISTICS: AdminCandidateStatistics = {
  totalCandidates: 0,
  activeProfiles: 0,
  pendingVerification: 0,
  recentlyRegistered: 0,
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'The request could not be completed.'
}

export function AdminCandidates() {
  const [candidates, setCandidates] = useState<AdminCandidateRecord[]>([])
  const [statistics, setStatistics] = useState(EMPTY_STATISTICS)
  const [nameQuery, setNameQuery] = useState('')
  const [emailQuery, setEmailQuery] = useState('')
  const [skillsQuery, setSkillsQuery] = useState('')
  const [qualification, setQualification] = useState('')
  const [industry, setIndustry] = useState('')
  const [experience, setExperience] = useState('')
  const [location, setLocation] = useState('')
  const [status, setStatus] = useState('')
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'name'>('newest')
  const [selectedCandidate, setSelectedCandidate] =
    useState<AdminCandidateRecord | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState<string>()
  const [actionError, setActionError] = useState<string>()
  const [updatingCandidateId, setUpdatingCandidateId] = useState<string>()
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    setIsLoading(true)
    setLoadError(undefined)

    void Promise.all([
      getAdminCandidates(controller.signal),
      getAdminCandidateStatistics(controller.signal),
    ])
      .then(([candidateResult, nextStatistics]) => {
        if (controller.signal.aborted) return
        setCandidates(candidateResult.candidates)
        setStatistics(nextStatistics)
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) setLoadError(getErrorMessage(error))
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false)
      })

    return () => controller.abort()
  }, [refreshKey])

  const filteredCandidates = useMemo(() => {
    const nQ = nameQuery.trim().toLowerCase()
    const eQ = emailQuery.trim().toLowerCase()
    const sQ = skillsQuery.trim().toLowerCase()
    const qQ = qualification.trim().toLowerCase()
    const lQ = location.trim().toLowerCase()

    const filtered = candidates.filter((c) => {
      return (
        (!nQ || c.name.toLowerCase().includes(nQ)) &&
        (!eQ || c.email.toLowerCase().includes(eQ)) &&
        (!sQ || c.skills.some((s) => s.toLowerCase().includes(sQ))) &&
        (!qQ || c.qualification.toLowerCase().includes(qQ)) &&
        (!industry || c.preferredIndustry === industry) &&
        (!experience || c.experience === experience) &&
        (!lQ || c.location.toLowerCase().includes(lQ)) &&
        (!status || c.status === status)
      )
    })

    return [...filtered].sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name)
      const timeA = Date.parse(a.registrationDate) || 0
      const timeB = Date.parse(b.registrationDate) || 0
      return sortBy === 'newest' ? timeB - timeA : timeA - timeB
    })
  }, [
    candidates,
    nameQuery,
    emailQuery,
    skillsQuery,
    qualification,
    industry,
    experience,
    location,
    status,
    sortBy,
  ])

  const clearFilters = () => {
    setNameQuery('')
    setEmailQuery('')
    setSkillsQuery('')
    setQualification('')
    setIndustry('')
    setExperience('')
    setLocation('')
    setStatus('')
    setSortBy('newest')
  }

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
  }

  const handleStatusChange = async (
    candidate: AdminCandidateRecord,
    nextStatus: AdminCandidateStatus,
  ) => {
    if (candidate.status === nextStatus) return
    setUpdatingCandidateId(candidate.id)
    setActionError(undefined)
    try {
      const updatedCandidate = await updateAdminCandidateStatus(
        candidate.id,
        nextStatus,
      )
      setCandidates((current) =>
        current.map((item) =>
          item.id === updatedCandidate.id ? updatedCandidate : item,
        ),
      )
      setSelectedCandidate((current) =>
        current?.id === updatedCandidate.id ? updatedCandidate : current,
      )
      setRefreshKey((current) => current + 1)
    } catch (error) {
      setActionError(getErrorMessage(error))
    } finally {
      setUpdatingCandidateId(undefined)
    }
  }

  const statCards = [
    { label: 'Total Candidates', value: statistics.totalCandidates, icon: Users },
    { label: 'Active Profiles', value: statistics.activeProfiles, icon: CheckCircle2 },
    { label: 'Pending Verification', value: statistics.pendingVerification, icon: Clock },
    { label: 'Recently Registered (30 days)', value: statistics.recentlyRegistered, icon: UserPlus },
  ] as const

  const inputClass =
    'h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-dark placeholder:text-text-secondary focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/20'

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header */}
      <Card hoverable={false}>
        <h1 className="text-2xl font-bold text-primary">Manage Candidates</h1>
        <p className="mt-1 text-sm text-text-secondary">
          Review candidate registrations, manage profiles and organize recruitment
          information.
        </p>
      </Card>

      {loadError && (
        <Card hoverable={false}>
          <p role="alert" className="text-sm text-error">
            Could not load candidates: {loadError}
          </p>
        </Card>
      )}
      {actionError && (
        <Card hoverable={false}>
          <p role="alert" className="text-sm text-error">
            Could not update candidate status: {actionError}
          </p>
        </Card>
      )}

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

      {/* Search and Filters */}
      <Card hoverable={false}>
        <form onSubmit={handleSearch} className="space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary"
                aria-hidden="true"
              />
              <input
                type="text"
                value={nameQuery}
                onChange={(e) => setNameQuery(e.target.value)}
                placeholder="Search by Candidate Name"
                aria-label="Search by Candidate Name"
                className={`${inputClass} pl-9`}
              />
            </div>

            <input
              type="text"
              value={emailQuery}
              onChange={(e) => setEmailQuery(e.target.value)}
              placeholder="Search by Email"
              aria-label="Search by Email"
              className={inputClass}
            />

            <input
              type="text"
              value={skillsQuery}
              onChange={(e) => setSkillsQuery(e.target.value)}
              placeholder="Search by Skills"
              aria-label="Search by Skills"
              className={inputClass}
            />

            <input
              type="text"
              value={qualification}
              onChange={(e) => setQualification(e.target.value)}
              placeholder="Filter by Qualification"
              aria-label="Filter by Qualification"
              className={inputClass}
            />

            <select
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              aria-label="Filter by Industry"
              className={inputClass}
            >
              <option value="">All Industries</option>
              {INDUSTRY_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>

            <select
              value={experience}
              onChange={(e) => setExperience(e.target.value)}
              aria-label="Filter by Experience"
              className={inputClass}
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
              className={inputClass}
            />

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              aria-label="Filter by Profile Status"
              className={inputClass}
            >
              <option value="">All Profile Statuses</option>
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex gap-2">
              <Button type="submit" variant="primary" size="sm">
                Search
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={clearFilters}
              >
                Clear Filters
              </Button>
            </div>

            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as 'newest' | 'oldest' | 'name')
              }
              aria-label="Sort candidates"
              className="h-9 rounded-lg border border-border bg-surface px-3 text-sm text-text-dark"
            >
              <option value="newest">Sort by Newest</option>
              <option value="oldest">Sort by Oldest</option>
              <option value="name">Sort by Name</option>
            </select>
          </div>
        </form>
      </Card>

      {/* Candidate Listing Table or Empty State */}
      {isLoading ? (
        <Card hoverable={false} className="py-14 text-center text-sm text-text-secondary">
          Loading candidate records...
        </Card>
      ) : filteredCandidates.length > 0 ? (
        <Card hoverable={false} className="overflow-x-auto p-0">
          <table className="w-full min-w-[960px] text-left text-sm">
            <thead className="border-b border-border bg-background/70 text-xs font-semibold uppercase tracking-wider text-text-secondary">
              <tr>
                <th className="px-4 py-3.5">Candidate ID</th>
                <th className="px-4 py-3.5">Candidate Name</th>
                <th className="px-4 py-3.5">Qualification</th>
                <th className="px-4 py-3.5">Experience</th>
                <th className="px-4 py-3.5">Skills</th>
                <th className="px-4 py-3.5">Preferred Industry</th>
                <th className="px-4 py-3.5">Location</th>
                <th className="px-4 py-3.5">Registration Date</th>
                <th className="px-4 py-3.5">Profile Status</th>
                <th className="px-4 py-3.5">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredCandidates.map((c) => (
                <tr key={c.id}>
                  <td className="px-4 py-3.5 text-xs text-text-secondary">{c.id}</td>
                  <td className="px-4 py-3.5 font-semibold text-primary">{c.name}</td>
                  <td className="px-4 py-3.5">{c.qualification}</td>
                  <td className="px-4 py-3.5">{c.experience}</td>
                  <td className="px-4 py-3.5">{c.skills.join(', ')}</td>
                  <td className="px-4 py-3.5">{c.preferredIndustry}</td>
                  <td className="px-4 py-3.5">{c.location}</td>
                  <td className="px-4 py-3.5">{c.registrationDate}</td>
                  <td className="px-4 py-3.5">
                    <div className="space-y-2">
                      <Badge variant="neutral">{c.status}</Badge>
                      <select
                        value={c.status}
                        onChange={(event) => {
                          const nextStatus = STATUS_OPTIONS.find(
                            (option) => option === event.target.value,
                          )
                          if (nextStatus) void handleStatusChange(c, nextStatus)
                        }}
                        aria-label={`Update status for ${c.name}`}
                        disabled={updatingCandidateId === c.id}
                        className={`${inputClass} min-w-44`}
                      >
                        {STATUS_OPTIONS.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                      {updatingCandidateId === c.id && (
                        <span className="text-xs text-text-secondary">Saving...</span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedCandidate(c)}
                    >
                      View Profile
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
            {loadError
              ? 'Candidate Records Unavailable'
              : candidates.length > 0
                ? 'No Candidates Match These Filters'
                : 'No Candidate Records Available'}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-text-secondary">
            {loadError
              ? 'Check the backend connection and administrator access, then try again.'
              : candidates.length > 0
                ? 'Try adjusting your search terms or clearing the filters.'
                : 'Candidate profiles will appear here after registration.'}
          </p>
          {!loadError && candidates.length === 0 && (
            <Link
              to="/register"
              className="mt-4 inline-block text-sm font-semibold text-secondary hover:underline"
            >
              Open candidate registration
            </Link>
          )}
        </Card>
      )}

      <AdminCandidateDetailsModal
        candidate={selectedCandidate}
        onClose={() => setSelectedCandidate(null)}
      />
    </div>
  )
}
