import { X } from 'lucide-react'
import { Badge, Button, Card } from '../ui'

export interface CandidateProfileRecord {
  id: string
  name: string
  qualification: string
  experience: string
  skills: string[]
  preferredIndustry: string
  preferredRole: string
  preferredLocation: string
  employmentPreference: string
  educationSummary?: string
  experienceSummary?: string
  resumeFileName?: string
  contactInfo?: string
}

export interface CandidateProfileModalProps {
  candidate: CandidateProfileRecord | null
  onClose: () => void
}

export function CandidateProfileModal({
  candidate,
  onClose,
}: CandidateProfileModalProps) {
  if (!candidate) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cand-profile-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <Card
        hoverable={false}
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto"
      >
        <div className="flex items-start justify-between border-b border-border pb-3">
          <div>
            <h2
              id="cand-profile-modal-title"
              className="text-xl font-bold text-primary"
            >
              {candidate.name}
            </h2>
            <p className="text-xs text-text-secondary">
              {candidate.preferredRole} • {candidate.preferredIndustry}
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
              Profile Overview
            </h3>
            <p className="mt-1">
              <strong>Preferred Job Role:</strong> {candidate.preferredRole}
            </p>
            <p>
              <strong>Preferred Location:</strong> {candidate.preferredLocation}
            </p>
          </div>

          <div className="border-t border-border pt-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-secondary">
              Education &amp; Experience
            </h3>
            <p className="mt-1">
              <strong>Education:</strong>{' '}
              {candidate.educationSummary ?? candidate.qualification}
            </p>
            <p>
              <strong>Work Experience:</strong>{' '}
              {candidate.experienceSummary ?? candidate.experience}
            </p>
          </div>

          <div className="border-t border-border pt-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-secondary">
              Skills
            </h3>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {candidate.skills.map((skill) => (
                <Badge key={skill} variant="neutral">
                  {skill}
                </Badge>
              ))}
            </div>
          </div>

          {candidate.resumeFileName && (
            <div className="border-t border-border pt-3">
              <p>
                <strong>Resume:</strong> {candidate.resumeFileName}
              </p>
            </div>
          )}

          {candidate.contactInfo && (
            <div className="border-t border-border pt-3">
              <p>
                <strong>Contact Information:</strong> {candidate.contactInfo}
              </p>
            </div>
          )}
        </div>

        <div className="mt-6 flex flex-wrap justify-end gap-2 border-t border-border pt-4">
          <Button type="button" variant="outline" size="sm" disabled>
            Shortlist Candidate
          </Button>
          <Button type="button" variant="outline" size="sm" disabled>
            Download Resume
          </Button>
          <Button type="button" variant="outline" size="sm" disabled>
            Contact Candidate
          </Button>
          <Button type="button" variant="primary" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </Card>
    </div>
  )
}
