import { useState, type FormEvent } from 'react'
import { Search, SlidersHorizontal, Users, X } from 'lucide-react'
import {
  CandidateProfileModal,
  type CandidateProfileRecord,
} from '../../components/employer/CandidateProfileModal'
import { Badge, Button, Card } from '../../components/ui'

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
  '0–1 Year',
  '1–3 Years',
  '3–5 Years',
  '5+ Years',
] as const

const EMPLOYMENT_OPTIONS = [
  'Full-time',
  'Part-time',
  'Contract',
  'Apprenticeship',
] as const

const WORK_MODE_OPTIONS = ['On-site', 'Hybrid', 'Remote'] as const

const NOTICE_PERIOD_OPTIONS = [
  'Immediate',
  '15 Days',
  '30 Days',
  '60 Days',
] as const

interface CandidateFilters {
  keyword: string
  skills: string
  industry: string
  qualification: string
  experience: string
  location: string
  employmentPreference: string
  educationLevel: string
  technicalSkills: string
  preferredLocation: string
  employmentType: string
  noticePeriod: string
  workMode: string
}

const INITIAL_FILTERS: CandidateFilters = {
  keyword: '',
  skills: '',
  industry: '',
  qualification: '',
  experience: '',
  location: '',
  employmentPreference: '',
  educationLevel: '',
  technicalSkills: '',
  preferredLocation: '',
  employmentType: '',
  noticePeriod: '',
  workMode: '',
}

const FILTER_LABELS: Record<keyof CandidateFilters, string> = {
  keyword: 'Keyword',
  skills: 'Skills',
  industry: 'Industry',
  qualification: 'Qualification',
  experience: 'Experience',
  location: 'Location',
  employmentPreference: 'Preference',
  educationLevel: 'Education',
  technicalSkills: 'Tech Skills',
  preferredLocation: 'Pref. Location',
  employmentType: 'Type',
  noticePeriod: 'Notice',
  workMode: 'Work Mode',
}

export function FindCandidates() {
  // Frontend-only: no real candidate profiles exist yet
  const candidates: CandidateProfileRecord[] = []

  const [filters, setFilters] = useState<CandidateFilters>(INITIAL_FILTERS)
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [selectedCandidate, setSelectedCandidate] =
    useState<CandidateProfileRecord | null>(null)

  const updateFilter = <K extends keyof CandidateFilters>(
    key: K,
    value: CandidateFilters[K]
  ) => {
    setFilters((prev) => ({ ...prev, [key]: value }))
  }

  const clearFilters = () => {
    setFilters(INITIAL_FILTERS)
  }

  const activeFilterEntries = (
    Object.entries(filters) as Array<[keyof CandidateFilters, string]>
  ).filter(([, value]) => value.trim() !== '')

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
  }

  const inputClass =
    'h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-dark placeholder:text-text-secondary focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/20'

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header */}
      <Card hoverable={false}>
        <h1 className="text-2xl font-bold text-primary">Find Candidates</h1>
        <p className="mt-1 text-sm text-text-secondary">
          Discover candidates based on your recruitment requirements.
        </p>
        <p className="mt-3 text-xs font-medium text-text-secondary">
          Candidate search is a frontend preview. A candidate database and backend
          integration are required to access real candidate profiles.
        </p>
      </Card>

      {/* Search & Filters */}
      <Card hoverable={false}>
        <form onSubmit={handleSearch} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary"
                aria-hidden="true"
              />
              <input
                type="text"
                value={filters.keyword}
                onChange={(e) => updateFilter('keyword', e.target.value)}
                placeholder="Search by Name or Keyword"
                aria-label="Search by Name or Keyword"
                className={`${inputClass} pl-9`}
              />
            </div>

            <input
              type="text"
              value={filters.skills}
              onChange={(e) => updateFilter('skills', e.target.value)}
              placeholder="Skills"
              aria-label="Skills"
              className={inputClass}
            />

            <select
              value={filters.industry}
              onChange={(e) => updateFilter('industry', e.target.value)}
              aria-label="Industry"
              className={inputClass}
            >
              <option value="">All Industries</option>
              {INDUSTRY_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>

            <input
              type="text"
              value={filters.qualification}
              onChange={(e) => updateFilter('qualification', e.target.value)}
              placeholder="Qualification"
              aria-label="Qualification"
              className={inputClass}
            />

            <select
              value={filters.experience}
              onChange={(e) => updateFilter('experience', e.target.value)}
              aria-label="Experience Level"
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
              value={filters.location}
              onChange={(e) => updateFilter('location', e.target.value)}
              placeholder="Location"
              aria-label="Location"
              className={inputClass}
            />

            <select
              value={filters.employmentPreference}
              onChange={(e) => updateFilter('employmentPreference', e.target.value)}
              aria-label="Employment Preference"
              className={inputClass}
            >
              <option value="">Employment Preference</option>
              {EMPLOYMENT_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>

            <div className="flex gap-2">
              <Button type="submit" variant="primary" size="sm" className="flex-1">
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
          </div>

          {/* Advanced Filters Toggle */}
          <div>
            <button
              type="button"
              onClick={() => setShowAdvanced((prev) => !prev)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-secondary hover:text-primary"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{showAdvanced ? 'Hide Advanced Filters' : 'Show Advanced Filters'}</span>
            </button>

            {showAdvanced && (
              <div className="mt-3 grid grid-cols-1 gap-3 border-t border-border pt-4 sm:grid-cols-2 lg:grid-cols-3">
                <input
                  type="text"
                  value={filters.educationLevel}
                  onChange={(e) => updateFilter('educationLevel', e.target.value)}
                  placeholder="Education Level"
                  aria-label="Education Level"
                  className={inputClass}
                />
                <input
                  type="text"
                  value={filters.technicalSkills}
                  onChange={(e) => updateFilter('technicalSkills', e.target.value)}
                  placeholder="Technical Skills"
                  aria-label="Technical Skills"
                  className={inputClass}
                />
                <input
                  type="text"
                  value={filters.preferredLocation}
                  onChange={(e) => updateFilter('preferredLocation', e.target.value)}
                  placeholder="Preferred Location"
                  aria-label="Preferred Location"
                  className={inputClass}
                />
                <select
                  value={filters.employmentType}
                  onChange={(e) => updateFilter('employmentType', e.target.value)}
                  aria-label="Employment Type"
                  className={inputClass}
                >
                  <option value="">Employment Type</option>
                  {EMPLOYMENT_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                <select
                  value={filters.noticePeriod}
                  onChange={(e) => updateFilter('noticePeriod', e.target.value)}
                  aria-label="Notice Period"
                  className={inputClass}
                >
                  <option value="">Notice Period</option>
                  {NOTICE_PERIOD_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                <select
                  value={filters.workMode}
                  onChange={(e) => updateFilter('workMode', e.target.value)}
                  aria-label="Work Mode Preference"
                  className={inputClass}
                >
                  <option value="">Work Mode Preference</option>
                  {WORK_MODE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </form>

        {/* Removable Filter Chips */}
        {activeFilterEntries.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-3">
            {activeFilterEntries.map(([key, value]) => (
              <span
                key={key}
                className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-medium text-primary"
              >
                <span>
                  {FILTER_LABELS[key]}: {value}
                </span>
                <button
                  type="button"
                  onClick={() => updateFilter(key, '')}
                  aria-label={`Remove ${FILTER_LABELS[key]} filter`}
                  className="rounded-full p-0.5 hover:bg-primary/20"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        )}
      </Card>

      {/* Candidate Results or Empty State */}
      {candidates.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {candidates.map((candidate) => (
            <Card key={candidate.id}>
              <h2 className="text-lg font-bold text-primary">{candidate.name}</h2>
              <p className="text-sm text-text-secondary">
                {candidate.qualification} • {candidate.experience}
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {candidate.skills.map((skill) => (
                  <Badge key={skill} variant="neutral">
                    {skill}
                  </Badge>
                ))}
              </div>
              <div className="mt-4">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedCandidate(candidate)}
                >
                  View Profile
                </Button>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card hoverable={false} className="py-14 text-center">
          <Users className="mx-auto h-12 w-12 text-text-secondary" aria-hidden="true" />
          <h2 className="mt-4 text-xl font-bold text-primary">
            No Candidate Profiles Available
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-text-secondary">
            Candidate profiles will become available after the candidate registration
            and secure backend modules are implemented.
          </p>
        </Card>
      )}

      <CandidateProfileModal
        candidate={selectedCandidate}
        onClose={() => setSelectedCandidate(null)}
      />
    </div>
  )
}
