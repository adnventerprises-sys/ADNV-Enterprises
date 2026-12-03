import { env } from '../config/env.js'
import { ApplicationStatus } from '../generated/prisma/enums.js'
import { readStoredResume } from './resumeStorage.service.js'
import { sendSmtpEmail } from './smtpEmail.service.js'
import type { EmailDeliveryStatus } from './smtpEmail.service.js'

export type { EmailDeliveryStatus } from './smtpEmail.service.js'

const APPLICATION_STATUS_LABELS: Record<ApplicationStatus, string> = {
  [ApplicationStatus.NEW]: 'New',
  [ApplicationStatus.UNDER_REVIEW]: 'Under Review',
  [ApplicationStatus.SHORTLISTED]: 'Shortlisted',
  [ApplicationStatus.INTERVIEW_SCHEDULED]: 'Interview Scheduled',
  [ApplicationStatus.SELECTED]: 'Selected',
  [ApplicationStatus.REJECTED]: 'Rejected',
  [ApplicationStatus.WITHDRAWN]: 'Withdrawn',
}

const APPLICATION_STATUS_GUIDANCE: Record<ApplicationStatus, string> = {
  [ApplicationStatus.NEW]:
    'Your application is currently recorded as New and is queued for review by our recruitment team.',
  [ApplicationStatus.UNDER_REVIEW]:
    'Your application is currently Under Review by our recruitment team. We will update you once the review is complete.',
  [ApplicationStatus.SHORTLISTED]:
    'Congratulations! Your application has been Shortlisted for further consideration. Our team will reach out with next steps.',
  [ApplicationStatus.INTERVIEW_SCHEDULED]:
    'Your application status is now Interview Scheduled. Our recruitment team will coordinate and confirm your interview details with you.',
  [ApplicationStatus.SELECTED]:
    'Congratulations! You have been Selected for this opportunity. Our recruitment team will contact you shortly regarding next steps.',
  [ApplicationStatus.REJECTED]:
    'Thank you for your interest in this role. After careful review, your application was not selected to move forward at this time.',
  [ApplicationStatus.WITHDRAWN]:
    'Your application has been marked as Withdrawn in our system. If you believe this is an error, please reply to our recruitment team.',
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

interface ApplicationStatusEmailDetails {
  applicationId: string
  candidateName: string
  candidateEmail: string
  jobTitle: string
  companyName: string
  previousStatus: ApplicationStatus
  newStatus: ApplicationStatus
}

export async function sendApplicationStatusUpdateEmail(
  details: ApplicationStatusEmailDetails,
): Promise<EmailDeliveryStatus> {
  const previousStatusLabel = APPLICATION_STATUS_LABELS[details.previousStatus]
  const newStatusLabel = APPLICATION_STATUS_LABELS[details.newStatus]
  const guidance = APPLICATION_STATUS_GUIDANCE[details.newStatus]

  const subject = `Application status updated: ${newStatusLabel} – ${details.jobTitle}`

  const text = [
    `Hello ${details.candidateName},`,
    '',
    `Your application status for ${details.jobTitle} at ${details.companyName} has been updated.`,
    '',
    `Previous Status: ${previousStatusLabel}`,
    `New Status: ${newStatusLabel}`,
    `Application Reference: ${details.applicationId}`,
    '',
    guidance,
    '',
    'Regards,',
    'ADNV Enterprises Recruitment Team',
  ].join('\n')

  const html = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(subject)}</title>
  </head>
  <body style="margin:0;padding:0;background-color:#f4f7fb;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1e293b;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f4f7fb;padding:24px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background-color:#ffffff;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
            <tr>
              <td style="background-color:#0f2942;padding:20px 24px;">
                <p style="margin:0;font-size:12px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:#93c5fd;">
                  ADNV Enterprises
                </p>
                <h1 style="margin:6px 0 0;font-size:20px;line-height:1.3;font-weight:700;color:#ffffff;">
                  Application Status Update
                </h1>
              </td>
            </tr>
            <tr>
              <td style="padding:24px;">
                <p style="margin:0 0 16px;font-size:15px;line-height:1.6;">
                  Hello <strong>${escapeHtml(details.candidateName)}</strong>,
                </p>
                <p style="margin:0 0 20px;font-size:15px;line-height:1.6;color:#334155;">
                  The status of your application for <strong>${escapeHtml(details.jobTitle)}</strong> at
                  <strong>${escapeHtml(details.companyName)}</strong> has been updated.
                </p>
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;margin-bottom:20px;">
                  <tr>
                    <td style="padding:16px;">
                      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="font-size:14px;line-height:1.5;">
                        <tr>
                          <td style="padding:4px 0;color:#64748b;width:42%;">Job Title</td>
                          <td style="padding:4px 0;font-weight:600;color:#0f2942;">${escapeHtml(details.jobTitle)}</td>
                        </tr>
                        <tr>
                          <td style="padding:4px 0;color:#64748b;">Company</td>
                          <td style="padding:4px 0;font-weight:600;color:#0f2942;">${escapeHtml(details.companyName)}</td>
                        </tr>
                        <tr>
                          <td style="padding:4px 0;color:#64748b;">Previous Status</td>
                          <td style="padding:4px 0;color:#475569;">${escapeHtml(previousStatusLabel)}</td>
                        </tr>
                        <tr>
                          <td style="padding:4px 0;color:#64748b;">New Status</td>
                          <td style="padding:4px 0;">
                            <span style="display:inline-block;background-color:#e0f2fe;color:#0369a1;font-weight:700;padding:2px 10px;border-radius:999px;font-size:13px;">
                              ${escapeHtml(newStatusLabel)}
                            </span>
                          </td>
                        </tr>
                        <tr>
                          <td style="padding:4px 0;color:#64748b;">Reference ID</td>
                          <td style="padding:4px 0;font-family:monospace;font-size:12px;color:#475569;">${escapeHtml(details.applicationId)}</td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                </table>
                <p style="margin:0 0 20px;font-size:14px;line-height:1.6;color:#334155;">
                  ${escapeHtml(guidance)}
                </p>
                <p style="margin:0;font-size:14px;line-height:1.6;color:#475569;">
                  Regards,<br />
                  <strong style="color:#0f2942;">ADNV Enterprises Recruitment Team</strong>
                </p>
              </td>
            </tr>
            <tr>
              <td style="background-color:#f8fafc;border-top:1px solid #e2e8f0;padding:14px 24px;font-size:12px;line-height:1.5;color:#64748b;">
                This is an automated notification regarding your job application with ADNV Enterprises.
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`

  return sendSmtpEmail({
    context: 'Application status update',
    referenceId: details.applicationId,
    recipientType: 'candidate',
    to: details.candidateEmail,
    subject,
    text,
    html,
  })
}

interface ApplicationEmailDetails {
  applicationId: string
  jobTitle: string
  companyName: string
  employerEmail: string
  candidateName: string
  candidateEmail: string
  candidateMobile: string
  currentLocation: string
  qualification: string
  experienceLevel: string
  skills: string[]
  resumeObjectKey: string
  resumeFileName: string
  coverLetter: string | null
}

export async function sendApplicationEmails(
  details: ApplicationEmailDetails,
): Promise<{
  admin: EmailDeliveryStatus
  employer: EmailDeliveryStatus
  candidate: EmailDeliveryStatus
}> {
  const adminText = [
    `A new application was submitted for ${details.jobTitle} at ${details.companyName}.`,
    '',
    `Application reference: ${details.applicationId}`,
    `Candidate: ${details.candidateName}`,
    `Email: ${details.candidateEmail}`,
    `Mobile: ${details.candidateMobile}`,
    `Current location: ${details.currentLocation}`,
    `Qualification: ${details.qualification}`,
    `Experience: ${details.experienceLevel}`,
    `Skills: ${details.skills.length ? details.skills.join(', ') : 'Not specified'}`,
    `Resume file: ${details.resumeFileName}`,
    '',
    `Resume attached: ${details.resumeFileName}`,
    ...(details.coverLetter ? ['', 'Cover letter:', details.coverLetter] : []),
  ].join('\n')

  const candidateText = [
    `Hello ${details.candidateName},`,
    '',
    `We received your application for ${details.jobTitle} at ${details.companyName}.`,
    `Your application reference is ${details.applicationId}.`,
    '',
    'The ADNV recruitment team will review your application. Please keep this reference for your records.',
    '',
    'Regards,',
    'ADNV Enterprises',
  ].join('\n')

  if (!env.SMTP_HOST || !env.SMTP_PORT || !env.SMTP_USER || !env.SMTP_PASSWORD || !env.EMAIL_FROM) {
    return {
      admin: 'not_configured',
      employer: 'not_configured',
      candidate: 'not_configured',
    }
  }

  const sendNotification = async (
    recipientType: 'admin' | 'employer',
    to: string,
  ): Promise<EmailDeliveryStatus> => {
    try {
      const resume = await readStoredResume(details.resumeObjectKey)
      return await sendSmtpEmail({
        context: 'Job application',
        referenceId: details.applicationId,
        recipientType,
        to,
        subject: `New application: ${details.jobTitle}`,
        text: adminText,
        attachments: [{ filename: details.resumeFileName, content: resume }],
      })
    } catch (error) {
      console.error('Job application notification email delivery failed.', {
        applicationId: details.applicationId,
        recipientType,
        error: error instanceof Error ? error.message : 'Unknown resume or SMTP error',
      })
      return 'failed'
    }
  }

  const [admin, employer, candidate] = await Promise.all([
    sendNotification('admin', env.ADMIN_APPLICATION_NOTIFICATION_EMAIL),
    sendNotification('employer', details.employerEmail),
    sendSmtpEmail({
      context: 'Job application',
      referenceId: details.applicationId,
      recipientType: 'candidate',
      to: details.candidateEmail,
      subject: `Application received: ${details.jobTitle}`,
      text: candidateText,
    }),
  ])
  return { admin, employer, candidate }
}
