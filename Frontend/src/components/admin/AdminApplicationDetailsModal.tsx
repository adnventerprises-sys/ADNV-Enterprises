import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { Badge, Button, Card } from '../ui'

export type AdminApplicationStatus =
  | 'NEW'
  | 'UNDER_REVIEW'
  | 'SHORTLISTED'
  | 'INTERVIEW_SCHEDULED'
  | 'SELECTED'
  | 'REJECTED'
  | 'WITHDRAWN'

export const ADMIN_APPLICATION_STATUSES: AdminApplicationStatus[] = [
  'NEW',
  'UNDER_REVIEW',
  'SHORTLISTED',
  'INTERVIEW_SCHEDULED',
  'SELECTED',
  'REJECTED',
  'WITHDRAWN',
]

export function applicationStatusLabel(status: AdminApplicationStatus): string {
  return {
    NEW: 'New',
    UNDER_REVIEW: 'Under Review',
    SHORTLISTED: 'Shortlisted',
    INTERVIEW_SCHEDULED: 'Interview Scheduled',
    SELECTED: 'Selected',
    REJECTED: 'Rejected',
    WITHDRAWN: 'Withdrawn',
  }[status]
}

export interface AdminApplicationRecord {
  id: string
  candidateName: string
  email: string
  mobile: string
  dateOfBirth: string | null
  qualification: string
  specialization: string | null
  institution: string | null
  graduationYear: number | null
  gender: string | null
  experience: string
  totalExperience: string | null
  previousEmployer: string | null
  previousRole: string | null
  currentLocation: string
  skills: string[]
  jobTitle: string
  industry: string
  employmentType: string
  jobLocation: string
  companyName: string
  contactPerson: string
  appliedDate: string
  status: AdminApplicationStatus
  resumeFileName: string
  coverLetter: string | null
}

export interface ApplicationStatusNotice {
  tone: 'success' | 'warning'
  message: string
}

export interface AdminApplicationDetailsModalProps {
  application: AdminApplicationRecord | null
  onClose: () => void
  onStatusUpdate: (status: AdminApplicationStatus) => Promise<void>
  onDownloadResume: () => Promise<void>
  isUpdating: boolean
  isDownloadingResume: boolean
  isLoading: boolean
  error: string | null
  statusNotice?: ApplicationStatusNotice | null
}

export function AdminApplicationDetailsModal({
  application,
  onClose,
  onStatusUpdate,
  onDownloadResume,
  isUpdating,
  isDownloadingResume,
  isLoading,
  error,
  statusNotice,
}: AdminApplicationDetailsModalProps) {
  if (!application) return null
  return (
    <ApplicationDetailsDialog
      application={application}
      onClose={onClose}
      onStatusUpdate={onStatusUpdate}
      onDownloadResume={onDownloadResume}
      isUpdating={isUpdating}
      isDownloadingResume={isDownloadingResume}
      isLoading={isLoading}
      error={error}
      statusNotice={statusNotice}
    />
  )
}

function ApplicationDetailsDialog({
  application,
  onClose,
  onStatusUpdate,
  onDownloadResume,
  isUpdating,
  isDownloadingResume,
  isLoading,
  error,
  statusNotice,
}: AdminApplicationDetailsModalProps & { application: AdminApplicationRecord }) {
  const [nextStatus, setNextStatus] = useState(application.status)

  useEffect(() => {
    setNextStatus(application.status)
  }, [application.id, application.status])

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="adm-app-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <Card
        hoverable={false}
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto"
      >
        <div className="flex items-start justify-between border-b border-border pb-3">
          <div>
            <h2 id="adm-app-modal-title" className="text-xl font-bold text-primary">
              {application.candidateName}
            </h2>
            <p className="text-xs text-text-secondary">
              Application ID: {application.id}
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

        <div className="mt-5 space-y-4 text-sm">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-secondary">
              Candidate Details
            </h3>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <p>
                <strong>Name:</strong> {application.candidateName}
              </p>
              <p>
                <strong>Email:</strong> {application.email}
              </p>
              <p>
                <strong>Mobile:</strong> {application.mobile}
              </p>
              <p>
                <strong>Date of Birth:</strong>{' '}
                {application.dateOfBirth || 'Not provided'}
              </p>
              <p>
                <strong>Qualification:</strong> {application.qualification}
              </p>
              <p>
                <strong>Specialization:</strong> {application.specialization || 'Not provided'}
              </p>
              <p>
                <strong>Institution:</strong> {application.institution || 'Not provided'}
              </p>
              <p>
                <strong>Graduation Year:</strong> {application.graduationYear ?? 'Not provided'}
              </p>
              <p>
                <strong>Gender:</strong> {application.gender || 'Not provided'}
              </p>
              <p>
                <strong>Current Location:</strong> {application.currentLocation}
              </p>
              <p>
                <strong>Experience:</strong> {application.experience}
              </p>
              <p>
                <strong>Total Experience:</strong> {application.totalExperience || 'Not provided'}
              </p>
              <p>
                <strong>Previous Employer:</strong> {application.previousEmployer || 'Not provided'}
              </p>
              <p>
                <strong>Previous Role:</strong> {application.previousRole || 'Not provided'}
              </p>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {application.skills.map((skill) => (
                <Badge key={skill} variant="neutral">
                  {skill}
                </Badge>
              ))}
            </div>
          </div>

          <div className="border-t border-border pt-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-secondary">
              Job &amp; Employer Details
            </h3>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <p>
                <strong>Job Title:</strong> {application.jobTitle}
              </p>
              <p>
                <strong>Industry:</strong> {application.industry}
              </p>
              <p>
                <strong>Employment Type:</strong> {application.employmentType}
              </p>
              <p>
                <strong>Job Location:</strong> {application.jobLocation}
              </p>
              <p>
                <strong>Company Name:</strong> {application.companyName}
              </p>
              <p>
                <strong>Contact Person:</strong> {application.contactPerson}
              </p>
            </div>
          </div>

          <div className="border-t border-border pt-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-secondary">
              Application Details
            </h3>
            <div className="mt-2 space-y-1.5">
              <p>
                <strong>Application Date:</strong>{' '}
                {new Date(application.appliedDate).toLocaleString('en-IN')}
              </p>
              <div>
                <strong>Current Status:</strong>{' '}
                <Badge variant="neutral">{applicationStatusLabel(application.status)}</Badge>
              </div>
              {application.resumeFileName && (
                <div className="flex flex-wrap items-center gap-3">
                  <p>
                    <strong>Resume:</strong> {application.resumeFileName}
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={isDownloadingResume}
                    onClick={() => void onDownloadResume()}
                  >
                    {isDownloadingResume ? 'Downloading…' : 'Download Resume'}
                  </Button>
                </div>
              )}
              {application.coverLetter && (
                <p>
                  <strong>Cover Letter:</strong> {application.coverLetter}
                </p>
              )}
            </div>
          </div>
        </div>

        {error && (
          <p role="alert" className="mt-4 text-sm text-error">
            {error}
          </p>
        )}
        {statusNotice && (
          <div
            role={statusNotice.tone === 'warning' ? 'alert' : 'status'}
            className={`mt-4 rounded-lg border p-3 text-sm ${
              statusNotice.tone === 'warning'
                ? 'border-error/30 bg-error/5 text-error'
                : 'border-secondary/30 bg-secondary/5 text-primary'
            }`}
          >
            {statusNotice.message}
          </div>
        )}
        {isLoading && (
          <p role="status" className="mt-4 text-sm text-text-secondary">
            Refreshing application details…
          </p>
        )}
        <div className="mt-6 flex flex-wrap items-center justify-end gap-2 border-t border-border pt-4">
          <label htmlFor="application-status" className="sr-only">
            Application status
          </label>
          <select
            id="application-status"
            value={nextStatus}
            onChange={(event) =>
              setNextStatus(event.target.value as AdminApplicationStatus)
            }
            disabled={isUpdating}
            className="h-9 rounded-lg border border-border bg-surface px-3 text-sm text-text-dark"
          >
            {ADMIN_APPLICATION_STATUSES.map((status) => (
              <option key={status} value={status}>
                {applicationStatusLabel(status)}
              </option>
            ))}
          </select>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isUpdating || nextStatus === application.status}
            onClick={() => void onStatusUpdate(nextStatus)}
          >
            {isUpdating ? 'Saving…' : 'Update Status'}
          </Button>
          <Button type="button" variant="primary" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </Card>
    </div>
  )
}
