import { X } from 'lucide-react'
import { Badge, Button, Card } from '../ui'
import type { AdminEmployerRecord } from '../../services/adminEmployers'

export interface AdminEmployerDetailsModalProps {
  employer: AdminEmployerRecord | null
  onClose: () => void
}

export function AdminEmployerDetailsModal({
  employer,
  onClose,
}: AdminEmployerDetailsModalProps) {
  if (!employer) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="adm-emp-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <Card
        hoverable={false}
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto"
      >
        <div className="flex items-start justify-between border-b border-border pb-3">
          <div>
            <h2 id="adm-emp-modal-title" className="text-xl font-bold text-primary">
              {employer.companyName}
            </h2>
            <p className="text-xs text-text-secondary">Employer ID: {employer.id}</p>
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
                <strong>Company Name:</strong> {employer.companyName}
              </p>
              <p>
                <strong>Industry:</strong> {employer.industry}
              </p>
              {employer.companyWebsite && (
                <p>
                  <strong>Website:</strong> {employer.companyWebsite}
                </p>
              )}
              {employer.companySize && (
                <p>
                  <strong>Company Size:</strong> {employer.companySize}
                </p>
              )}
              {employer.yearEstablished && (
                <p>
                  <strong>Year Established:</strong> {employer.yearEstablished}
                </p>
              )}
            </div>
            {employer.description && (
              <p className="mt-2">
                <strong>Description:</strong> {employer.description}
              </p>
            )}
          </div>

          <div className="border-t border-border pt-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-secondary">
              Contact Information
            </h3>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <p>
                <strong>Contact Person:</strong> {employer.contactPerson}
              </p>
              {employer.designation && (
                <p>
                  <strong>Designation:</strong> {employer.designation}
                </p>
              )}
              <p>
                <strong>Official Email:</strong> {employer.officialEmail}
              </p>
              <p>
                <strong>Mobile Number:</strong> {employer.mobile}
              </p>
            </div>
          </div>

          <div className="border-t border-border pt-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-secondary">
              Address &amp; Account Information
            </h3>
            <div className="mt-2 space-y-1.5">
              <p>
                <strong>Location:</strong>{' '}
                {employer.completeAddress ?? employer.location}
              </p>
              <p>
                <strong>Registration Date:</strong> {employer.registrationDate}
              </p>
              <div>
                <strong>Account Status:</strong>{' '}
                <Badge variant="neutral">{employer.status}</Badge>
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
