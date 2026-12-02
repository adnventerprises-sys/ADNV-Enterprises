import { Link } from 'react-router-dom'
import {
  Bookmark,
  Briefcase,
  Calendar,
  Clock,
  GraduationCap,
  IndianRupee,
  MapPin,
} from 'lucide-react'
import { useSavedJobs } from '../../hooks/useSavedJobs'
import type { Job } from '../../types/job'
import { Badge, Button, Card } from '../ui'

export interface JobCardProps {
  job: Job
}

export function JobCard({ job }: JobCardProps) {
  const { isSaved, toggleSaveJob, error, clearError } = useSavedJobs()
  const saved = isSaved(job.id)
  const handleSave = () => {
    clearError()
    void toggleSaveJob(job.id).catch(() => undefined)
  }

  return (
    <Card className="flex h-full flex-col justify-between">
      <div>
        {/* Top Badges & Bookmark */}
        <div className="mb-3 flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="primary">{job.industry}</Badge>
            <Badge variant="neutral">{job.jobType}</Badge>
          </div>
          <button
            type="button"
            onClick={handleSave}
            aria-label={saved ? 'Remove saved job' : 'Save job'}
            aria-pressed={saved}
            className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors ${
              saved
                ? 'border-accent/40 bg-accent/15 text-accent'
                : 'border-border bg-surface text-text-secondary hover:border-secondary hover:text-secondary'
            }`}
          >
            <Bookmark
              className={`h-4 w-4 ${saved ? 'fill-current' : ''}`}
              aria-hidden="true"
            />
          </button>
        </div>
        {error && (
          <p role="alert" className="mb-3 text-xs text-error">
            {error}
          </p>
        )}

        {/* Title & Company Label */}
        <h3 className="text-lg font-bold text-primary">{job.title}</h3>
        <p className="mt-1 text-xs font-medium text-text-secondary">
          {job.companyLabel}
        </p>
        {job.shortDescription && (
          <p className="mt-2.5 text-sm leading-relaxed text-text-secondary">
            {job.shortDescription}
          </p>
        )}

        {/* Job Metadata */}
        <ul className="mt-4 space-y-2.5 border-t border-border pt-4 text-sm text-text-dark">
          <li className="flex items-center gap-2.5">
            <MapPin className="h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
            <span>{job.location}</span>
          </li>
          <li className="flex items-center gap-2.5">
            <IndianRupee className="h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
            <span className="font-medium">{job.salary}</span>
          </li>
          <li className="flex items-center gap-2.5">
            <GraduationCap className="h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
            <span>{job.qualification}</span>
          </li>
          <li className="flex items-center gap-2.5">
            <Briefcase className="h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
            <span>Experience: {job.experience}</span>
          </li>
          <li className="flex items-center gap-2.5">
            <Clock className="h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
            <span>{job.jobType}</span>
          </li>
          <li className="flex items-center gap-2.5">
            <Calendar className="h-4 w-4 shrink-0 text-text-secondary" aria-hidden="true" />
            <span className="text-text-secondary">{job.postedDate}</span>
          </li>
        </ul>
      </div>

      {/* Actions */}
      <div className="mt-6 flex flex-col gap-2.5 border-t border-border pt-4 sm:flex-row">
        <Link to={`/jobs/${job.id}`} className="flex-1">
          <Button variant="outline" size="sm" className="w-full">
            View Details
          </Button>
        </Link>
        <Link to={`/jobs/${job.id}/apply`} className="flex-1">
          <Button variant="primary" size="sm" className="w-full">
            Apply Now
          </Button>
        </Link>
      </div>
    </Card>
  )
}
