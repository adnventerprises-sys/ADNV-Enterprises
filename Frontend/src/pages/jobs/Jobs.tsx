import { useEffect, useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  Building2,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import { JobCard } from '../../components/jobs/JobCard'
import { Badge, Button, Card, Container } from '../../components/ui'
import { listPublicJobs } from '../../services/publicJobs'
import type { Job } from '../../types/job'

const INDUSTRY_FILTERS = [
  'Pharmaceutical',
  'Chemical',
  'Manufacturing',
  'BPO',
  'HR and Corporate',
] as const

const EXPERIENCE_FILTERS = ['Fresher', '0–1 Year', '1–3 Years', '3–5 Years', '5+ Years'] as const

const EMPLOYMENT_TYPE_FILTERS = [
  'Full-time',
  'Part-time',
  'Contract',
  'Apprenticeship',
  'Temporary',
] as const

const EDUCATION_FILTERS = [
  'Intermediate',
  'ITI',
  'Diploma',
  'Any Degree',
  'B.Tech',
] as const

const LOCATION_FILTERS = [
  'Hyderabad',
  'Kukatpally',
  'Madhapur',
  'Gachibowli',
  'Other',
] as const

type SortOption = 'latest' | 'title-asc' | 'salary-asc' | 'salary-desc'

const JOBS_PER_PAGE = 6

function normalizeIndustryParam(raw: string | null): string {
  if (!raw) return ''
  const lower = raw.trim().toLowerCase()
  const map: Record<string, string> = {
    pharmaceutical: 'Pharmaceutical',
    chemical: 'Chemical',
    manufacturing: 'Manufacturing',
    bpo: 'BPO',
    'hr-corporate': 'HR and Corporate',
    'hr and non-it': 'HR and Corporate',
    'hr and corporate': 'HR and Corporate',
  }
  return map[lower] ?? raw
}

export function Jobs() {
  const [searchParams, setSearchParams] = useSearchParams()

  const initialKeyword =
    searchParams.get('keyword') ?? searchParams.get('q') ?? ''
  const initialIndustry = normalizeIndustryParam(searchParams.get('industry'))
  const initialLocation = searchParams.get('location') ?? ''

  const [keyword, setKeyword] = useState(initialKeyword)
  const [industry, setIndustry] = useState(initialIndustry)
  const [location, setLocation] = useState(initialLocation)
  const [experience, setExperience] = useState('')
  const [employmentType, setEmploymentType] = useState('')
  const [education, setEducation] = useState('')
  const [sortBy, setSortBy] = useState<SortOption>('latest')
  const [currentPage, setCurrentPage] = useState(1)
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)
  const [jobs, setJobs] = useState<Job[]>([])
  const [totalJobs, setTotalJobs] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  // Sync URL query params if user navigates via Navbar/Industry links
  useEffect(() => {
    const urlKeyword =
      searchParams.get('keyword') ?? searchParams.get('q') ?? ''
    const urlIndustry = normalizeIndustryParam(searchParams.get('industry'))
    const urlLocation = searchParams.get('location') ?? ''

    setKeyword(urlKeyword)
    setIndustry(urlIndustry)
    setLocation(urlLocation)
    setCurrentPage(1)
  }, [searchParams])

  useEffect(() => {
    const controller = new AbortController()
    setIsLoading(true)
    setLoadError(null)
    listPublicJobs(
      {
        keyword: keyword.trim() || undefined,
        industry: industry || undefined,
        location: location.trim() || undefined,
        experience: experience || undefined,
        employmentType: employmentType || undefined,
        qualification: education || undefined,
        sortBy,
        page: currentPage,
        pageSize: JOBS_PER_PAGE,
      },
      controller.signal,
    )
      .then((response) => {
        setJobs(response.jobs)
        setTotalJobs(response.total)
        setTotalPages(response.totalPages)
      })
      .catch((requestError: unknown) => {
        if (!controller.signal.aborted) {
          setLoadError(
            requestError instanceof Error
              ? requestError.message
              : 'Job opportunities could not be loaded.',
          )
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false)
      })
    return () => controller.abort()
  }, [keyword, industry, location, experience, employmentType, education, sortBy, currentPage])

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const params = new URLSearchParams()
    if (keyword.trim()) params.set('keyword', keyword.trim())
    if (industry) params.set('industry', industry)
    if (location.trim()) params.set('location', location.trim())
    setSearchParams(params)
    setCurrentPage(1)
  }

  const clearAllFilters = () => {
    setKeyword('')
    setIndustry('')
    setLocation('')
    setExperience('')
    setEmploymentType('')
    setEducation('')
    setSortBy('latest')
    setCurrentPage(1)
    setSearchParams(new URLSearchParams())
  }

  const activeFilterCount = [
    industry,
    experience,
    employmentType,
    education,
    location,
  ].filter(Boolean).length

  const filterSidebarContent = (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <h2 className="text-base font-bold text-primary">Filter Jobs</h2>
        {(activeFilterCount > 0 || keyword.trim() !== '') && (
          <button
            type="button"
            onClick={clearAllFilters}
            className="text-xs font-semibold text-secondary hover:text-primary"
          >
            Clear All Filters
          </button>
        )}
      </div>

      {/* Industry Filter */}
      <div>
        <label
          htmlFor="filter-industry"
          className="block text-xs font-semibold uppercase tracking-wider text-text-secondary"
        >
          Industry
        </label>
        <select
          id="filter-industry"
          value={industry}
          onChange={(e) => {
            setIndustry(e.target.value)
            setCurrentPage(1)
          }}
          className="mt-2 h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-dark focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/20"
        >
          <option value="">All Industries</option>
          {INDUSTRY_FILTERS.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>

      {/* Experience Filter */}
      <div>
        <label
          htmlFor="filter-experience"
          className="block text-xs font-semibold uppercase tracking-wider text-text-secondary"
        >
          Experience
        </label>
        <select
          id="filter-experience"
          value={experience}
          onChange={(e) => {
            setExperience(e.target.value)
            setCurrentPage(1)
          }}
          className="mt-2 h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-dark focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/20"
        >
          <option value="">Any Experience</option>
          {EXPERIENCE_FILTERS.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>

      {/* Employment Type Filter */}
      <div>
        <label
          htmlFor="filter-type"
          className="block text-xs font-semibold uppercase tracking-wider text-text-secondary"
        >
          Employment Type
        </label>
        <select
          id="filter-type"
          value={employmentType}
          onChange={(e) => {
            setEmploymentType(e.target.value)
            setCurrentPage(1)
          }}
          className="mt-2 h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-dark focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/20"
        >
          <option value="">All Types</option>
          {EMPLOYMENT_TYPE_FILTERS.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>

      {/* Education Filter */}
      <div>
        <label
          htmlFor="filter-education"
          className="block text-xs font-semibold uppercase tracking-wider text-text-secondary"
        >
          Education
        </label>
        <select
          id="filter-education"
          value={education}
          onChange={(e) => {
            setEducation(e.target.value)
            setCurrentPage(1)
          }}
          className="mt-2 h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-dark focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/20"
        >
          <option value="">Any Qualification</option>
          {EDUCATION_FILTERS.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>

      {/* Location Filter */}
      <div>
        <label
          htmlFor="filter-location"
          className="block text-xs font-semibold uppercase tracking-wider text-text-secondary"
        >
          Location
        </label>
        <select
          id="filter-location"
          value={location}
          onChange={(e) => {
            setLocation(e.target.value)
            setCurrentPage(1)
          }}
          className="mt-2 h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-dark focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/20"
        >
          <option value="">All Locations</option>
          {LOCATION_FILTERS.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>
    </div>
  )

  return (
    <>
      {/* 1. Jobs Hero Section */}
      <section className="border-b border-border bg-gradient-to-br from-light-blue/70 via-surface to-background bg-grid-pattern py-10 sm:py-14">
        <Container>
          <div className="max-w-3xl">
            <Badge variant="primary" className="mb-3 uppercase tracking-wider">
              CAREER OPPORTUNITIES
            </Badge>
            <h1 className="text-3xl font-bold tracking-tight text-primary sm:text-4xl">
              Find Your Next Career Opportunity
            </h1>
            <p className="mt-3 text-base leading-relaxed text-text-secondary">
              Explore job opportunities across pharmaceutical, chemical, manufacturing,
              BPO, HR, and other sectors.
            </p>
          </div>

          {/* Search Panel */}
          <form
            onSubmit={handleSearchSubmit}
            className="mt-7 rounded-xl border border-border bg-background/70 p-3 shadow-xs sm:p-4"
            aria-label="Search jobs"
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
              <div className="relative lg:col-span-4">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={keyword}
                  onChange={(e) => {
                    setKeyword(e.target.value)
                    setCurrentPage(1)
                  }}
                  placeholder="Job title or keyword"
                  aria-label="Job title or keyword"
                  className="h-11 w-full rounded-lg border border-border bg-surface pl-9 pr-3 text-sm text-text-dark placeholder:text-text-secondary focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/20"
                />
              </div>

              <div className="relative lg:col-span-3">
                <Building2
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary"
                  aria-hidden="true"
                />
                <select
                  value={industry}
                  onChange={(e) => {
                    setIndustry(e.target.value)
                    setCurrentPage(1)
                  }}
                  aria-label="Industry"
                  className="h-11 w-full appearance-none rounded-lg border border-border bg-surface pl-9 pr-8 text-sm text-text-dark focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/20"
                >
                  <option value="">All Industries</option>
                  {INDUSTRY_FILTERS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div className="relative lg:col-span-3">
                <MapPin
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={location}
                  onChange={(e) => {
                    setLocation(e.target.value)
                    setCurrentPage(1)
                  }}
                  placeholder="Location (e.g. Hyderabad)"
                  aria-label="Location"
                  className="h-11 w-full rounded-lg border border-border bg-surface pl-9 pr-3 text-sm text-text-dark placeholder:text-text-secondary focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/20"
                />
              </div>

              <div className="sm:col-span-2 lg:col-span-2">
                <Button type="submit" variant="primary" size="md" className="h-11 w-full">
                  Search Jobs
                </Button>
              </div>
            </div>
          </form>
        </Container>
      </section>

      {/* 2. Job Listing Layout */}
      <section className="bg-background py-10 sm:py-14">
        <Container>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Desktop Left Sidebar */}
            <aside className="hidden lg:col-span-3 lg:block">
              <Card hoverable={false} className="sticky top-22">
                {filterSidebarContent}
              </Card>
            </aside>

            {/* Right Results Section */}
            <div className="lg:col-span-9">
              {/* Mobile Filter Toggle + Header */}
              <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-xl font-bold text-primary sm:text-2xl">
                    Available Job Opportunities
                  </h2>
                  <p className="mt-1 text-sm text-text-secondary">
                    Showing {jobs.length} of {totalJobs}{' '}
                    {totalJobs === 1 ? 'job opportunity' : 'job opportunities'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setMobileFiltersOpen((prev) => !prev)}
                    className="lg:hidden"
                  >
                    <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                    <span>
                      Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
                    </span>
                  </Button>

                  <div className="flex items-center gap-2">
                    <label
                      htmlFor="sort-jobs"
                      className="text-xs font-semibold uppercase tracking-wider text-text-secondary"
                    >
                      Sort:
                    </label>
                    <select
                      id="sort-jobs"
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as SortOption)}
                      className="h-9 rounded-lg border border-border bg-surface px-3 text-sm text-text-dark focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/20"
                    >
                      <option value="latest">Latest Jobs</option>
                      <option value="title-asc">Job Title A–Z</option>
                      <option value="salary-asc">Salary: Low to High</option>
                      <option value="salary-desc">Salary: High to Low</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Collapsible Mobile/Tablet Filters */}
              {mobileFiltersOpen && (
                <Card hoverable={false} className="mb-6 lg:hidden">
                  <div className="mb-2 flex justify-end">
                    <button
                      type="button"
                      onClick={() => setMobileFiltersOpen(false)}
                      aria-label="Close filters"
                      className="rounded-md p-1 text-text-secondary hover:bg-background"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  {filterSidebarContent}
                </Card>
              )}

              {/* Job Cards or Empty State */}
              {loadError ? (
                <Card hoverable={false} className="py-12 text-center">
                  <p role="alert" className="text-sm text-error">{loadError}</p>
                </Card>
              ) : isLoading ? (
                <Card hoverable={false} className="py-12 text-center">
                  <p role="status" className="text-sm text-text-secondary">
                    Loading job opportunities…
                  </p>
                </Card>
              ) : jobs.length > 0 ? (
                <>
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    {jobs.map((job) => (
                      <JobCard key={job.id} job={job} />
                    ))}
                  </div>

                  {/* Pagination */}
                  {totalPages > 1 && (
                    <div className="mt-8 flex items-center justify-between border-t border-border pt-6">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={currentPage <= 1}
                        onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      >
                        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                        <span>Previous</span>
                      </Button>

                      <span className="text-sm font-medium text-text-secondary">
                        Page {currentPage} of {totalPages}
                      </span>

                      <Button
                        variant="outline"
                        size="sm"
                        disabled={currentPage >= totalPages}
                        onClick={() =>
                          setCurrentPage((p) => Math.min(totalPages, p + 1))
                        }
                      >
                        <span>Next</span>
                        <ChevronRight className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    </div>
                  )}
                </>
              ) : (
                <Card hoverable={false} className="py-12 text-center">
                  <h3 className="text-lg font-bold text-primary">
                    No matching jobs found
                  </h3>
                  <p className="mx-auto mt-2 max-w-md text-sm text-text-secondary">
                    Try changing your search keyword or removing some filters to explore
                    more opportunities.
                  </p>
                  <div className="mt-6">
                    <Button variant="primary" size="md" onClick={clearAllFilters}>
                      Clear Filters
                    </Button>
                  </div>
                </Card>
              )}
            </div>
          </div>
        </Container>
      </section>
    </>
  )
}
