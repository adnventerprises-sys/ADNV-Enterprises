import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useJobs } from '../../hooks/useJobs'
import { JobCard } from '../jobs/JobCard'
import { Badge, Button, Container, SectionHeading } from '../ui'

export function FeaturedJobs() {
  const { jobs, isLoading, error } = useJobs()
  const featured = jobs.filter((j) => j.isFeatured)
  const featuredJobs = (featured.length > 0 ? featured : jobs).slice(0, 3)

  return (
    <section className="bg-light-blue/75 backdrop-blur-md py-14 sm:py-18 lg:py-20">
      <Container>
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <SectionHeading
            eyebrow="FIND YOUR NEXT ROLE"
            title="Explore Latest Job Opportunities"
            description="Discover opportunities across different industries and take the next step in your career."
          />
          <Badge variant="primary" className="shrink-0">
            Featured Jobs ({featuredJobs.length})
          </Badge>
        </div>

        {error ? (
          <p role="alert" className="mt-8 text-sm text-error">{error}</p>
        ) : isLoading ? (
          <p role="status" className="mt-8 text-sm text-text-secondary">
            Loading current opportunities…
          </p>
        ) : featuredJobs.length > 0 ? (
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featuredJobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        ) : (
          <p className="mt-8 text-sm text-text-secondary">
            There are no active job opportunities right now.
          </p>
        )}

        <div className="mt-10 flex flex-col items-center justify-center gap-3 text-center">
          <Link to="/jobs">
            <Button variant="secondary" size="lg">
              <span>View All Jobs</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </Link>
          <p className="text-xs text-text-secondary">
            Listings are sourced from active job postings.
          </p>
        </div>
      </Container>
    </section>
  )
}
