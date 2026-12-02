import { env } from '../config/env.js'
import { readStoredResume } from './resumeStorage.service.js'
import { sendSmtpEmail } from './smtpEmail.service.js'
import type { EmailDeliveryStatus } from './smtpEmail.service.js'

export type { EmailDeliveryStatus } from './smtpEmail.service.js'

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
