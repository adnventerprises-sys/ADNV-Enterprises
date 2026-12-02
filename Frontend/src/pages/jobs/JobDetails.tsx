import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  GraduationCap,
  IndianRupee,
  MapPin,
} from 'lucide-react'
import { JobCard } from '../../components/jobs/JobCard'
import { Badge, Button, Card, Container } from '../../components/ui'
import { useJobs } from '../../hooks/useJobs'
import { useSavedJobs } from '../../hooks/useSavedJobs'
import { getPublicJob } from '../../services/publicJobs'
import type { Job } from '../../types/job'

export function JobDetails() {
  const { id } = useParams<{ id: string }>()
  const { jobs: relatedJobs } = useJobs()
  const { isSaved, toggleSaveJob, error: savedJobError, clearError } = useSavedJobs()
  const [job, setJob] = useState<Job | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  useEffect(() => {
    if (!id) {
      setJob(null)
      setLoadError('The job link is invalid.')
      setIsLoading(false)
      return
    }

    const controller = new AbortController()
    setIsLoading(true)
    setLoadError(null)
    getPublicJob(id, controller.signal)
      .then(setJob)
      .catch((requestError: unknown) => {
        if (!controller.signal.aborted) {
          setJob(null)
          setLoadError(
            requestError instanceof Error
              ? requestError.message
              : 'Job details could not be loaded.',
          )
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false)
      })
    return () => controller.abort()
  }, [id])

  if (isLoading) {
    return (
      <section className="bg-background py-16 sm:py-24">
        <Container>
          <Card hoverable={false} className="mx-auto max-w-xl py-12 text-center">
            <p role="status" className="text-sm text-text-secondary">
              Loading job details…
            </p>
          </Card>
        </Container>
      </section>
    )
  }

  if (!job) {
    return (
      <section className="bg-background py-16 sm:py-24">
        <Container>
          <Card hoverable={false} className="mx-auto max-w-xl py-12 text-center">
            <h1 className="text-2xl font-bold text-primary">Job Not Found</h1>
            <p className="mt-3 text-sm leading-relaxed text-text-secondary">
              {loadError ?? 'The job opportunity may no longer be available.'}
            </p>
            <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link to="/jobs" className="w-full sm:w-auto">
                <Button variant="primary" size="md" className="w-full sm:w-auto">
                  Browse All Jobs
                </Button>
              </Link>
              <Link to="/" className="w-full sm:w-auto">
                <Button variant="outline" size="md" className="w-full sm:w-auto">
                  Go to Home
                </Button>
              </Link>
            </div>
          </Card>
        </Container>
      </section>
    )
  }

  const responsibilities = job.responsibilities ?? []
  const skills = job.skills ?? []
  const similarJobs = relatedJobs.filter(
    (item) => item.industry === job.industry && item.id !== job.id
  ).slice(0, 3)
  const handleSave = () => {
    clearError()
    void toggleSaveJob(job.id).catch(() => undefined)
  }

  return (
    <>
      {/* Job Header Section */}
      <section className="border-b border-border bg-surface py-10 sm:py-14">
        <Container>
          <div className="mb-5">
            <Link
              to="/jobs"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-secondary hover:text-primary"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back to Jobs</span>
            </Link>
          </div>

          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
            <div>
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <Badge variant="primary">{job.industry}</Badge>
                <Badge variant="neutral">{job.jobType}</Badge>
              </div>

              <h1 className="text-2xl font-bold tracking-tight text-primary sm:text-3xl lg:text-4xl">
                {job.title}
              </h1>
              <p className="mt-1.5 text-sm font-medium text-text-secondary">
                {job.companyLabel}
              </p>

              <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2.5 text-sm text-text-dark">
                <span className="inline-flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-secondary" aria-hidden="true" />
                  {job.location}
                </span>
                {job.salary && (
                  <span className="inline-flex items-center gap-2 font-medium">
                    <IndianRupee className="h-4 w-4 text-secondary" aria-hidden="true" />
                    {job.salary}
                  </span>
                )}
                <span className="inline-flex items-center gap-2">
                  <Briefcase className="h-4 w-4 text-secondary" aria-hidden="true" />
                  {job.experience}
                </span>
                <span className="inline-flex items-center gap-2">
                  <GraduationCap className="h-4 w-4 text-secondary" aria-hidden="true" />
                  {job.qualification}
                </span>
                {job.postedDate && (
                  <span className="inline-flex items-center gap-2 text-text-secondary">
                    <Calendar className="h-4 w-4" aria-hidden="true" />
                    {job.postedDate}
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row lg:shrink-0">
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={handleSave}
                aria-label={isSaved(job.id) ? 'Remove saved job' : 'Save job'}
                className="w-full sm:w-auto"
              >
                <Bookmark
                  className={`h-4 w-4 ${isSaved(job.id) ? 'fill-current text-accent' : ''}`}
                  aria-hidden="true"
                />
                <span>{isSaved(job.id) ? 'Saved' : 'Save Job'}</span>
              </Button>
              <Link to={`/jobs/${job.id}/apply`} className="w-full sm:w-auto">
                <Button variant="primary" size="lg" className="w-full sm:w-auto">
                  Apply Now
                </Button>
              </Link>
              <Link to="/jobs" className="w-full sm:w-auto">
                <Button variant="outline" size="lg" className="w-full sm:w-auto">
                  Back to Jobs
                </Button>
              </Link>
            </div>
          </div>
          {savedJobError && (
            <p role="alert" className="mt-3 text-sm text-error">
              {savedJobError}
            </p>
          )}
        </Container>
      </section>

      {/* Main Content + Sidebar */}
      <section className="bg-background py-10 sm:py-14">
        <Container>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Left Main Content */}
            <div className="space-y-6 lg:col-span-8">
              {/* Job Description */}
              <Card hoverable={false}>
                <h2 className="text-xl font-bold text-primary">Job Description</h2>
                <p className="mt-3 text-sm leading-relaxed text-text-secondary sm:text-base">
                  {job.description}
                </p>
              </Card>

              {/* Key Responsibilities */}
              <Card hoverable={false}>
                <h2 className="text-xl font-bold text-primary">Key Responsibilities</h2>
                <ul className="mt-4 space-y-2.5 text-sm text-text-dark sm:text-base">
                  {responsibilities.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </Card>

              {/* Required Qualifications */}
              <Card hoverable={false}>
                <h2 className="text-xl font-bold text-primary">
                  Required Qualifications
                </h2>
                <ul className="mt-4 space-y-2.5 text-sm text-text-dark sm:text-base">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-secondary"
                      aria-hidden="true"
                    />
                    <span>Education: {job.qualification}</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-secondary"
                      aria-hidden="true"
                    />
                    <span>Experience: {job.experience}</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-secondary"
                      aria-hidden="true"
                    />
                    <span>Relevant skills and willingness to follow workplace procedures</span>
                  </li>
                </ul>
              </Card>

              {/* Skills Section */}
              <Card hoverable={false}>
                <h2 className="text-xl font-bold text-primary">Relevant Skills</h2>
                <div className="mt-4 flex flex-wrap gap-2">
                  {skills.map((skill) => (
                    <Badge key={skill} variant="neutral">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </Card>
            </div>

            {/* Right Sidebar */}
            <aside className="space-y-6 lg:col-span-4">
              <Card hoverable={false}>
                <h2 className="text-lg font-bold text-primary">
                  Additional Information
                </h2>
                <dl className="mt-4 space-y-3.5 text-sm">
                  <div className="flex items-center justify-between border-b border-border pb-2.5">
                    <dt className="flex items-center gap-2 text-text-secondary">
                      <Clock className="h-4 w-4" aria-hidden="true" />
                      Employment Type
                    </dt>
                    <dd className="font-semibold text-text-dark">{job.jobType}</dd>
                  </div>

                  <div className="flex items-center justify-between border-b border-border pb-2.5">
                    <dt className="flex items-center gap-2 text-text-secondary">
                      <MapPin className="h-4 w-4" aria-hidden="true" />
                      Work Location
                    </dt>
                    <dd className="font-semibold text-text-dark">{job.location}</dd>
                  </div>

                  {job.salary && (
                    <div className="flex items-center justify-between border-b border-border pb-2.5">
                      <dt className="flex items-center gap-2 text-text-secondary">
                        <IndianRupee className="h-4 w-4" aria-hidden="true" />
                        Salary Range
                      </dt>
                      <dd className="font-semibold text-text-dark">{job.salary}</dd>
                    </div>
                  )}

                  <div className="flex items-center justify-between border-b border-border pb-2.5">
                    <dt className="flex items-center gap-2 text-text-secondary">
                      <Briefcase className="h-4 w-4" aria-hidden="true" />
                      Experience
                    </dt>
                    <dd className="font-semibold text-text-dark">{job.experience}</dd>
                  </div>
                  {job.workMode && (
                    <div className="flex items-center justify-between border-b border-border pb-2.5">
                      <dt className="text-text-secondary">Work Mode</dt>
                      <dd className="font-semibold text-text-dark">{job.workMode}</dd>
                    </div>
                  )}
                  {job.applicationDeadline && (
                    <div className="flex items-center justify-between border-b border-border pb-2.5">
                      <dt className="text-text-secondary">Apply By</dt>
                      <dd className="font-semibold text-text-dark">
                        {new Date(`${job.applicationDeadline}T00:00:00`).toLocaleDateString('en-IN')}
                      </dd>
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <dt className="flex items-center gap-2 text-text-secondary">
                      <GraduationCap className="h-4 w-4" aria-hidden="true" />
                      Education
                    </dt>
                    <dd className="font-semibold text-text-dark">{job.qualification}</dd>
                  </div>
                </dl>
              </Card>

              {/* Application CTA */}
              <Card hoverable={false} className="bg-primary text-white">
                <h2 className="text-lg font-bold text-white">
                  Interested in This Opportunity?
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-white/80">
                  If this role matches your interests and qualifications, submit your
                  application for consideration.
                </p>
                <div className="mt-5">
                  <Link to={`/jobs/${job.id}/apply`}>
                    <Button variant="secondary" size="md" className="w-full">
                      <span>Apply for This Job</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </Link>
                </div>
              </Card>
            </aside>
          </div>
        </Container>
      </section>

      {/* Similar Jobs */}
      <section className="border-t border-border bg-surface py-12 sm:py-16">
        <Container>
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <h2 className="text-xl font-bold text-primary sm:text-2xl">
              Similar Jobs in {job.industry}
            </h2>
            <Link to="/jobs">
              <Button variant="outline" size="sm">
                <span>View All Jobs</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
          </div>

          {similarJobs.length > 0 ? (
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {similarJobs.map((similar) => (
                <JobCard key={similar.id} job={similar} />
              ))}
            </div>
          ) : (
            <Card hoverable={false} className="mt-8 py-8 text-center">
              <p className="text-sm text-text-secondary">
                No other current opportunities are listed under {job.industry}.
              </p>
            </Card>
          )}
        </Container>
      </section>
    </>
  )
}
