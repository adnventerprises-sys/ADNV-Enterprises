import { env } from '../config/env.js'
import { ApplicationStatus } from '../generated/prisma/enums.js'
import {
  buildApplicationStatusUpdateEmail,
  buildApplicationSubmittedCandidateEmail,
  buildApplicationSubmittedStaffEmail,
} from './emailTemplates.service.js'
import { readStoredResume } from './resumeStorage.service.js'
import { sendSmtpEmail } from './smtpEmail.service.js'
import type { EmailDeliveryStatus } from './smtpEmail.service.js'

export type { EmailDeliveryStatus } from './smtpEmail.service.js'

interface ApplicationStatusEmailDetails {
  applicationId: string
  candidateName: string
  candidateEmail: string
  jobTitle: string
  companyName: string
  previousStatus: ApplicationStatus
  newStatus: ApplicationStatus
  trackingUrl?: string
  interviewLink?: string
  interviewDateTime?: string
  interviewLocation?: string
}

export async function sendApplicationStatusUpdateEmail(
  details: ApplicationStatusEmailDetails,
): Promise<EmailDeliveryStatus> {
  const emailContent = buildApplicationStatusUpdateEmail({
    applicationId: details.applicationId,
    candidateName: details.candidateName,
    jobTitle: details.jobTitle,
    companyName: details.companyName,
    previousStatus: details.previousStatus,
    newStatus: details.newStatus,
    ...(details.trackingUrl ? { trackingUrl: details.trackingUrl } : {}),
    ...(details.interviewLink ? { interviewLink: details.interviewLink } : {}),
    ...(details.interviewDateTime ? { interviewDateTime: details.interviewDateTime } : {}),
    ...(details.interviewLocation ? { interviewLocation: details.interviewLocation } : {}),
  })

  return sendSmtpEmail({
    context: 'Application status update',
    referenceId: details.applicationId,
    recipientType: 'candidate',
    to: details.candidateEmail,
    subject: emailContent.subject,
    text: emailContent.text,
    html: emailContent.html,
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
  if (!env.SMTP_HOST || !env.SMTP_PORT || !env.SMTP_USER || !env.SMTP_PASSWORD || !env.EMAIL_FROM) {
    return {
      admin: 'not_configured',
      employer: 'not_configured',
      candidate: 'not_configured',
    }
  }

  const staffEmailContent = buildApplicationSubmittedStaffEmail({
    applicationId: details.applicationId,
    jobTitle: details.jobTitle,
    companyName: details.companyName,
    candidateName: details.candidateName,
    candidateEmail: details.candidateEmail,
    candidateMobile: details.candidateMobile,
    currentLocation: details.currentLocation,
    qualification: details.qualification,
    experienceLevel: details.experienceLevel,
    skills: details.skills,
    resumeFileName: details.resumeFileName,
    coverLetter: details.coverLetter,
  })

  const candidateEmailContent = buildApplicationSubmittedCandidateEmail({
    applicationId: details.applicationId,
    candidateName: details.candidateName,
    jobTitle: details.jobTitle,
    companyName: details.companyName,
  })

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
        subject: staffEmailContent.subject,
        text: staffEmailContent.text,
        html: staffEmailContent.html,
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
      subject: candidateEmailContent.subject,
      text: candidateEmailContent.text,
      html: candidateEmailContent.html,
    }),
  ])
  return { admin, employer, candidate }
}
