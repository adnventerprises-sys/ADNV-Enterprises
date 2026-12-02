import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { Badge, Button, Card } from '../ui'

export type AdminEnquiryStatus =
  | 'New'
  | 'In Progress'
  | 'Awaiting Response'
  | 'Resolved'
  | 'Closed'

export interface AdminEnquiryRecord {
  id: string
  fullName: string
  email: string
  mobile: string
  enquiryType: string
  subject: string
  message: string
  submissionDate: string
  status: AdminEnquiryStatus
  internalNotes?: string | null
  responseNotes?: string | null
}

export interface EnquiryDetailsModalProps {
  enquiry: AdminEnquiryRecord | null
  onClose: () => void
  onSave: (input: {
    status: AdminEnquiryStatus
    internalNotes: string
    responseNotes: string
  }) => Promise<void>
  isSaving: boolean
  error?: string
}

export function EnquiryDetailsModal({
  enquiry,
  onClose,
  onSave,
  isSaving,
  error,
}: EnquiryDetailsModalProps) {
  if (!enquiry) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="adm-enq-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <EnquiryDialog
        enquiry={enquiry}
        onClose={onClose}
        onSave={onSave}
        isSaving={isSaving}
        error={error}
      />
    </div>
  )
}

function EnquiryDialog({
  enquiry,
  onClose,
  onSave,
  isSaving,
  error,
}: EnquiryDetailsModalProps & { enquiry: AdminEnquiryRecord }) {
  const [status, setStatus] = useState(enquiry.status)
  const [internalNotes, setInternalNotes] = useState(enquiry.internalNotes ?? '')
  const [responseNotes, setResponseNotes] = useState(enquiry.responseNotes ?? '')

  useEffect(() => {
    setStatus(enquiry.status)
    setInternalNotes(enquiry.internalNotes ?? '')
    setResponseNotes(enquiry.responseNotes ?? '')
  }, [enquiry])

  const inputClass =
    'mt-1 w-full rounded-lg border border-border bg-surface p-2.5 text-sm text-text-dark'

  return (
      <Card hoverable={false} className="max-h-[90vh] w-full max-w-2xl overflow-y-auto">
        <div className="flex items-start justify-between border-b border-border pb-3">
          <div>
            <h2 id="adm-enq-modal-title" className="text-xl font-bold text-primary">
              {enquiry.subject}
            </h2>
            <p className="text-xs text-text-secondary">Enquiry ID: {enquiry.id}</p>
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
              Contact Information
            </h3>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <p>
                <strong>Full Name:</strong> {enquiry.fullName}
              </p>
              <p>
                <strong>Email:</strong> {enquiry.email}
              </p>
              <p>
                <strong>Mobile Number:</strong> {enquiry.mobile}
              </p>
            </div>
          </div>

          <div className="border-t border-border pt-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-secondary">
              Enquiry Information
            </h3>
            <div className="mt-2 space-y-1.5">
              <p>
                <strong>Enquiry Type:</strong> {enquiry.enquiryType}
              </p>
              <p>
                <strong>Subject:</strong> {enquiry.subject}
              </p>
              <p>
                <strong>Message:</strong> {enquiry.message}
              </p>
              <p>
                <strong>Submission Date:</strong> {enquiry.submissionDate}
              </p>
              <div>
                <strong>Current Status:</strong>{' '}
                <Badge variant="neutral">{enquiry.status}</Badge>
              </div>
            </div>
          </div>

          <div className="border-t border-border pt-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-secondary">
              Admin Notes
            </h3>
            <div className="mt-2 space-y-3">
              <div>
                <label className="block text-xs font-medium text-text-secondary">
                  Internal Notes
                </label>
                <textarea
                  rows={2}
                  value={internalNotes}
                  onChange={(event) => setInternalNotes(event.target.value)}
                  disabled={isSaving}
                  placeholder="Private notes for the ADNV team"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-text-secondary">
                  Response Notes
                </label>
                <textarea
                  rows={2}
                  value={responseNotes}
                  onChange={(event) => setResponseNotes(event.target.value)}
                  disabled={isSaving}
                  placeholder="Record the response sent to the contact"
                  className={inputClass}
                />
                <p className="mt-1 text-xs text-text-secondary">
                  Response notes are saved internally and are not emailed to the contact.
                </p>
              </div>
            </div>
          </div>
        </div>

        {error && <p role="alert" className="mt-4 text-sm text-error">{error}</p>}

        <div className="mt-6 flex flex-wrap justify-end gap-2 border-t border-border pt-4">
          <label htmlFor="enquiry-status" className="sr-only">
            Enquiry status
          </label>
          <select
            id="enquiry-status"
            value={status}
            onChange={(event) => setStatus(event.target.value as AdminEnquiryStatus)}
            disabled={isSaving}
            className="h-9 rounded-lg border border-border bg-surface px-3 text-sm text-text-dark"
          >
            {ENQUIRY_STATUSES.map((option) => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isSaving}
            onClick={() =>
              void onSave({ status, internalNotes, responseNotes })
            }
          >
            {isSaving ? 'Saving...' : 'Save Updates'}
          </Button>
          <Button type="button" variant="primary" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </Card>
  )
}

const ENQUIRY_STATUSES: AdminEnquiryStatus[] = [
  'New',
  'In Progress',
  'Awaiting Response',
  'Resolved',
  'Closed',
]
