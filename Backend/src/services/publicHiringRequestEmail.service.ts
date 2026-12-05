import { env } from '../config/env.js'
import type { CreatePublicHiringRequestInput } from '../validators/publicHiringRequests.validator.js'
import {
  buildHiringRequirementAdminEmail,
  buildHiringRequirementSubmitterEmail,
} from './emailTemplates.service.js'
import { sendSmtpEmail } from './smtpEmail.service.js'

export async function sendPublicHiringRequestEmails(
  requestId: string,
  details: CreatePublicHiringRequestInput,
) {
  const adminEmail = buildHiringRequirementAdminEmail(requestId, details)
  const submitterEmail = buildHiringRequirementSubmitterEmail(requestId, details)

  const [admin, submitter] = await Promise.all([
    sendSmtpEmail({
      context: 'Hiring requirement',
      referenceId: requestId,
      recipientType: 'admin',
      to: env.ADMIN_HIRING_NOTIFICATION_EMAIL,
      subject: adminEmail.subject,
      text: adminEmail.text,
      html: adminEmail.html,
    }),
    sendSmtpEmail({
      context: 'Hiring requirement',
      referenceId: requestId,
      recipientType: 'submitter',
      to: details.officialEmail,
      subject: submitterEmail.subject,
      text: submitterEmail.text,
      html: submitterEmail.html,
    }),
  ])
  return { admin, submitter }
}
