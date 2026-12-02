import { X } from 'lucide-react'
import { Badge, Button, Card } from '../ui'
import type { AdminCandidateRecord } from '../../services/adminCandidates'

export interface AdminCandidateDetailsModalProps {
  candidate: AdminCandidateRecord | null
  onClose: () => void
}

export function AdminCandidateDetailsModal({
  candidate,
  onClose,
}: AdminCandidateDetailsModalProps) {
  if (!candidate) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="adm-cand-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <Card
        hoverable={false}
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto"
      >
        <div className="flex items-start justify-between border-b border-border pb-3">
          <div>
            <h2 id="adm-cand-modal-title" className="text-xl font-bold text-primary">
              {candidate.name}
            </h2>
            <p className="text-xs text-text-secondary">
              Candidate ID: {candidate.id}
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
              Personal Information
            </h3>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <p>
                <strong>Name:</strong> {candidate.name}
              </p>
              <p>
                <strong>Email:</strong> {candidate.email}
              </p>
              <p>
                <strong>Mobile:</strong> {candidate.mobile}
              </p>
              <p>
                <strong>Location:</strong> {candidate.location}
              </p>
            </div>
          </div>

          <div className="border-t border-border pt-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-secondary">
              Education
            </h3>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <p>
                <strong>Qualification:</strong> {candidate.qualification}
              </p>
              {candidate.institution && (
                <p>
                  <strong>Institution:</strong> {candidate.institution}
                </p>
              )}
              {candidate.graduationYear && (
                <p>
                  <strong>Graduation Year:</strong> {candidate.graduationYear}
                </p>
              )}
            </div>
          </div>

          <div className="border-t border-border pt-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-secondary">
              Professional Information
            </h3>
            <div className="mt-2 space-y-1.5">
              <p>
                <strong>Experience:</strong> {candidate.experience}
              </p>
              {candidate.previousRole && (
                <p>
                  <strong>Previous Role:</strong> {candidate.previousRole}
                </p>
              )}
              <p>
                <strong>Preferred Industry:</strong> {candidate.preferredIndustry}
              </p>
              <p>
                <strong>Preferred Location:</strong> {candidate.preferredLocation}
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {candidate.skills.map((skill) => (
                  <Badge key={skill} variant="neutral">
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>
          </div>

          <div className="border-t border-border pt-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-secondary">
              Documents &amp; Account Information
            </h3>
            <div className="mt-2 space-y-1.5">
              <p>
                <strong>Resume:</strong>{' '}
                {candidate.resumeFileName ?? 'Not uploaded'}
              </p>
              <p>
                <strong>Registration Date:</strong> {candidate.registrationDate}
              </p>
              <div>
                <strong>Profile Status:</strong>{' '}
                <Badge variant="neutral">{candidate.status}</Badge>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 flex justify-end border-t border-border pt-4">
          <Button type="button" variant="primary" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </Card>
    </div>
  )
}
