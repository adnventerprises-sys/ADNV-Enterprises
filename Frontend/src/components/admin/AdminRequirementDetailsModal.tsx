import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { Badge, Button, Card } from '../ui'

export type AdminRequirementStatus =
  | 'Submitted'
  | 'Pending Review'
  | 'In Progress'
  | 'Candidate Sourcing'
  | 'Interview Coordination'
  | 'Completed'
  | 'Rejected'
  | 'Closed'

export interface AdminRequirementRecord {
  id: string
  source: 'Employer Portal' | 'Public Website'
  companyName: string
  contactPerson: string
  designation?: string
  officialEmail: string
  mobile: string
  companyLocation: string
  companyWebsite?: string
  jobTitle: string
  industry: string
  department?: string
  openings: number
  employmentType: string
  workMode: string
  jobLocation: string
  qualification: string
  experience: string
  requiredSkills: string
  preferredSkills?: string
  responsibilities: string
  salaryRange?: string
  salaryType: string
  benefits?: string
  expectedJoiningDate?: string
  priority: 'Normal' | 'Urgent'
  description?: string
  additionalMessage?: string
  submissionDate: string
  status: AdminRequirementStatus
}

export interface AdminRequirementDetailsModalProps {
  requirement: AdminRequirementRecord | null
  onClose: () => void
  onStatusUpdate: (status: AdminRequirementStatus) => Promise<void>
  isUpdating: boolean
  isLoading: boolean
  error?: string
}

export function AdminRequirementDetailsModal({
  requirement,
  onClose,
  onStatusUpdate,
  isUpdating,
  isLoading,
  error,
}: AdminRequirementDetailsModalProps) {
  if (!requirement) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="adm-req-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <RequirementDialog
        requirement={requirement}
        onClose={onClose}
        onStatusUpdate={onStatusUpdate}
        isUpdating={isUpdating}
        isLoading={isLoading}
        error={error}
      />
    </div>
  )
}

function RequirementDialog({
  requirement,
  onClose,
  onStatusUpdate,
  isUpdating,
  isLoading,
  error,
}: AdminRequirementDetailsModalProps & { requirement: AdminRequirementRecord }) {
  const [nextStatus, setNextStatus] = useState(requirement.status)

  useEffect(() => {
    setNextStatus(requirement.status)
  }, [requirement.id, requirement.status])

  return (
      <Card hoverable={false} className="max-h-[90vh] w-full max-w-2xl overflow-y-auto">
        <div className="flex items-start justify-between border-b border-border pb-3">
          <div>
            <h2 id="adm-req-modal-title" className="text-xl font-bold text-primary">
              {requirement.jobTitle}
            </h2>
            <p className="text-xs text-text-secondary">
              Requirement ID: {requirement.id} · {requirement.source}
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
              Company Information
            </h3>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <p>
                <strong>Company:</strong> {requirement.companyName}
              </p>
              <p>
                <strong>Contact Person:</strong> {requirement.contactPerson}
              </p>
              <p>
                <strong>Official Email:</strong> {requirement.officialEmail}
              </p>
              <p>
                <strong>Mobile:</strong> {requirement.mobile}
              </p>
              <p>
                <strong>Location:</strong> {requirement.companyLocation}
              </p>
              {requirement.companyWebsite && (
                <p>
                  <strong>Website:</strong>{' '}
                  <a
                    href={requirement.companyWebsite}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-secondary underline"
                  >
                    {requirement.companyWebsite}
                  </a>
                </p>
              )}
            </div>
          </div>

          <div className="border-t border-border pt-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-secondary">
              Job &amp; Candidate Requirements
            </h3>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <p>
                <strong>Industry:</strong> {requirement.industry}
              </p>
              <p>
                <strong>Openings:</strong> {requirement.openings}
              </p>
              <p>
                <strong>Employment Type:</strong> {requirement.employmentType} (
                {requirement.workMode})
              </p>
              <p>
                <strong>Job Location:</strong> {requirement.jobLocation}
              </p>
              <p>
                <strong>Qualification:</strong> {requirement.qualification}
              </p>
              <p>
                <strong>Experience:</strong> {requirement.experience}
              </p>
            </div>
            <p className="mt-2">
              <strong>Required Skills:</strong> {requirement.requiredSkills}
            </p>
            <p className="mt-1">
              <strong>Responsibilities:</strong> {requirement.responsibilities}
            </p>
          </div>

          <div className="border-t border-border pt-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-secondary">
              Salary &amp; Additional Information
            </h3>
            <div className="mt-2 space-y-1.5">
              <p>
                <strong>Salary:</strong> {requirement.salaryRange ?? 'Not specified'} (
                {requirement.salaryType})
              </p>
              <p>
                <strong>Priority:</strong> {requirement.priority}
              </p>
              <div>
                <strong>Status:</strong>{' '}
                <Badge variant="neutral">{requirement.status}</Badge>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap justify-end gap-2 border-t border-border pt-4">
          <Button type="button" variant="outline" size="sm" disabled>
            Assign Recruitment Team
          </Button>
          <label htmlFor="requirement-status" className="sr-only">
            Requirement status
          </label>
          <select
            id="requirement-status"
            value={nextStatus}
            onChange={(event) =>
              setNextStatus(event.target.value as AdminRequirementStatus)
            }
            disabled={isUpdating}
            className="h-9 rounded-lg border border-border bg-surface px-3 text-sm text-text-dark"
          >
            {REQUIREMENT_STATUSES.map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isUpdating || nextStatus === requirement.status}
            onClick={() => void onStatusUpdate(nextStatus)}
          >
            {isUpdating ? 'Saving...' : 'Update Status'}
          </Button>
          <Button type="button" variant="primary" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
        {isLoading && (
          <p role="status" className="mt-3 text-sm text-text-secondary">
            Refreshing requirement details...
          </p>
        )}
        {error && <p role="alert" className="mt-3 text-sm text-error">{error}</p>}
      </Card>
  )
}

const REQUIREMENT_STATUSES: AdminRequirementStatus[] = [
  'Submitted',
  'Pending Review',
  'In Progress',
  'Candidate Sourcing',
  'Interview Coordination',
  'Completed',
  'Rejected',
  'Closed',
]
