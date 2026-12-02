import { Link } from 'react-router-dom'
import { Calendar, IndianRupee, MapPin } from 'lucide-react'
import { Badge, Button, Card } from '../ui'

export type ApplicationStatus =
  | 'New'
  | 'Under Review'
  | 'Shortlisted'
  | 'Interview Scheduled'
  | 'Selected'
  | 'Rejected'
  | 'Withdrawn'

export interface ApplicationRecord {
  id: string
  jobId: string
  jobTitle: string
  companyName?: string
  industry: string
  location: string
  salary?: string
  appliedDate: string
  status: ApplicationStatus
  message?: string
  resumeFileName?: string
}

export interface ApplicationCardProps {
  application: ApplicationRecord
  onViewDetails: (application: ApplicationRecord) => void
}

export function ApplicationCard({
  application,
  onViewDetails,
}: ApplicationCardProps) {
  return (
    <Card className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
      <div>
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <Badge variant="primary">{application.industry}</Badge>
          <Badge variant="neutral">{application.status}</Badge>
        </div>

        <h3 className="text-lg font-bold text-primary">{application.jobTitle}</h3>
        {application.companyName && (
          <p className="mt-0.5 text-sm text-text-dark">{application.companyName}</p>
        )}

        <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-text-secondary">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-4 w-4 text-secondary" aria-hidden="true" />
            {application.location}
          </span>
          {application.salary && (
            <span className="inline-flex items-center gap-1.5 font-medium text-text-dark">
              <IndianRupee className="h-4 w-4 text-secondary" aria-hidden="true" />
              {application.salary}
            </span>
          )}
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-4 w-4" aria-hidden="true" />
            Applied: {application.appliedDate}
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-2 sm:shrink-0 sm:flex-row">
        <Link to={`/jobs/${application.jobId}`}>
          <Button variant="outline" size="sm" className="w-full sm:w-auto">
            View Job Details
          </Button>
        </Link>
        <Button
          type="button"
          variant="primary"
          size="sm"
          onClick={() => onViewDetails(application)}
          className="w-full sm:w-auto"
        >
          View Application Details
        </Button>
      </div>
    </Card>
  )
}
