import { X } from 'lucide-react'
import { Badge, Button, Card } from '../ui'

export type EmployerApplicationStatus =
  | 'New'
  | 'Under Review'
  | 'Shortlisted'
  | 'Interview Scheduled'
  | 'Selected'
  | 'Rejected'

export interface EmployerApplicationRecord {
  id: string
  candidateName: string
  email: string
  mobile: string
  location: string
  qualification: string
  experience: string
  skills: string[]
  resumeFileName?: string
  coverLetter?: string
  appliedJob: string
  industry: string
  appliedDate: string
  status: EmployerApplicationStatus
}

export interface ApplicationDetailsModalProps {
  application: EmployerApplicationRecord | null
  onClose: () => void
}

export function ApplicationDetailsModal({
  application,
  onClose,
}: ApplicationDetailsModalProps) {
  if (!application) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="emp-app-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <Card
        hoverable={false}
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto"
      >
        <div className="flex items-start justify-between border-b border-border pb-3">
          <div>
            <h2 id="emp-app-modal-title" className="text-xl font-bold text-primary">
              {application.candidateName}
            </h2>
            <p className="text-xs text-text-secondary">
              Applied for {application.appliedJob}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1 text-text-secondary hover:bg-background"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-5 text-sm">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-secondary">
              Candidate Information
            </h3>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <p>
                <strong>Full Name:</strong> {application.candidateName}
              </p>
              <p>
                <strong>Email:</strong> {application.email}
              </p>
              <p>
                <strong>Mobile:</strong> {application.mobile}
              </p>
              <p>
                <strong>Location:</strong> {application.location}
              </p>
            </div>
          </div>

          <div className="border-t border-border pt-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-secondary">
              Professional Information
            </h3>
            <div className="mt-2 space-y-2">
              <p>
                <strong>Qualification:</strong> {application.qualification}
              </p>
              <p>
                <strong>Experience:</strong> {application.experience}
              </p>
              <p>
                <strong>Skills:</strong> {application.skills.join(', ')}
              </p>
              {application.resumeFileName && (
                <p>
                  <strong>Resume:</strong> {application.resumeFileName}
                </p>
              )}
              {application.coverLetter && (
                <p>
                  <strong>Cover Letter:</strong> {application.coverLetter}
                </p>
              )}
            </div>
          </div>

          <div className="border-t border-border pt-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-secondary">
              Application Information
            </h3>
            <div className="mt-2 flex flex-wrap items-center gap-4">
              <p>
                <strong>Applied Job:</strong> {application.appliedJob}
              </p>
              <p>
                <strong>Applied Date:</strong> {application.appliedDate}
              </p>
              <div>
                <strong>Status:</strong>{' '}
                <Badge variant="neutral">{application.status}</Badge>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap justify-end gap-2 border-t border-border pt-4">
          <Button type="button" variant="outline" size="sm" disabled>
            Download Resume
          </Button>
          <Button type="button" variant="outline" size="sm" disabled>
            Shortlist Candidate
          </Button>
          <Button type="button" variant="outline" size="sm" disabled>
            Schedule Interview
          </Button>
          <Button type="button" variant="outline" size="sm" disabled>
            Reject Application
          </Button>
          <Button type="button" variant="primary" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </Card>
    </div>
  )
}
