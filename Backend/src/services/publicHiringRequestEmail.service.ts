import { env } from '../config/env.js'
import type { CreatePublicHiringRequestInput } from '../validators/publicHiringRequests.validator.js'
import { sendSmtpEmail } from './smtpEmail.service.js'

export async function sendPublicHiringRequestEmails(
  requestId: string,
  details: CreatePublicHiringRequestInput,
) {
  const employmentType = details.employmentType.replace(/_/g, ' ').toLowerCase()
  const adminText = [
    'A new hiring requirement was submitted through the ADNV website.',
    '',
    `Request reference: ${requestId}`,
    `Company: ${details.companyName}`,
    `Contact person: ${details.contactPerson}`,
    `Official email: ${details.officialEmail}`,
    `Mobile: ${details.mobile}`,
    `Company location: ${details.companyLocation}`,
    `Company website: ${details.companyWebsite ?? 'Not provided'}`,
    '',
    `Position: ${details.jobTitle}`,
    `Industry: ${details.industry}`,
    `Openings: ${details.openings}`,
    `Employment type: ${employmentType}`,
    `Qualification: ${details.qualification}`,
    `Experience: ${details.experience}`,
    `Salary range: ${details.salaryRange ?? 'Not provided'}`,
    `Job location: ${details.jobLocation}`,
    `Required skills: ${details.requiredSkills ?? 'Not provided'}`,
    '',
    'Job description / responsibilities:',
    details.jobDescription,
    ...(details.additionalMessage
      ? ['', 'Additional message:', details.additionalMessage]
      : []),
  ].join('\n')
  const submitterText = [
    `Hello ${details.contactPerson},`,
    '',
    `We received your hiring requirement for ${details.jobTitle} from ${details.companyName}.`,
    `Your request reference is ${requestId}.`,
    '',
    'The ADNV recruitment team will review your requirement and contact you.',
    '',
    'Regards,',
    'ADNV Enterprises',
  ].join('\n')

  const [admin, submitter] = await Promise.all([
    sendSmtpEmail({
      context: 'Hiring requirement',
      referenceId: requestId,
      recipientType: 'admin',
      to: env.ADMIN_HIRING_NOTIFICATION_EMAIL,
      subject: `New hiring requirement: ${details.jobTitle} - ${details.companyName}`,
      text: adminText,
    }),
    sendSmtpEmail({
      context: 'Hiring requirement',
      referenceId: requestId,
      recipientType: 'submitter',
      to: details.officialEmail,
      subject: `We received your hiring requirement - ${details.jobTitle}`,
      text: submitterText,
    }),
  ])
  return { admin, submitter }
}
