import { env } from '../config/env.js'
import { ApplicationStatus } from '../generated/prisma/enums.js'
import type { CreatePublicHiringRequestInput } from '../validators/publicHiringRequests.validator.js'
import {
  renderAdnvBrandedEmail,
  type CalloutTone,
  type DetailBadgeTone,
  type EmailDetailRow,
  type RenderedEmailContent,
} from './emailBrandLayout.service.js'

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
    'Congratulations! Your application has been Shortlisted for further consideration. Our recruitment team will reach out with next steps.',
  [ApplicationStatus.INTERVIEW_SCHEDULED]:
    'Your application status is now Interview Scheduled. Our recruitment team will coordinate and confirm your interview details with you.',
  [ApplicationStatus.SELECTED]:
    'Congratulations! You have been Selected for this opportunity. Our recruitment team will contact you shortly regarding onboarding and next steps.',
  [ApplicationStatus.REJECTED]:
    'Thank you for your interest in this role. After careful review, your application was not selected to move forward at this time. We encourage you to explore other openings with ADNV Enterprises.',
  [ApplicationStatus.WITHDRAWN]:
    'Your application has been marked as Withdrawn in our system. If you believe this is an error, please reply to our recruitment team.',
}

const APPLICATION_STATUS_BADGE_TONE: Record<ApplicationStatus, DetailBadgeTone> = {
  [ApplicationStatus.NEW]: 'navy',
  [ApplicationStatus.UNDER_REVIEW]: 'navy',
  [ApplicationStatus.SHORTLISTED]: 'yellow',
  [ApplicationStatus.INTERVIEW_SCHEDULED]: 'yellow',
  [ApplicationStatus.SELECTED]: 'success',
  [ApplicationStatus.REJECTED]: 'danger',
  [ApplicationStatus.WITHDRAWN]: 'neutral',
}

const APPLICATION_STATUS_CALLOUT_TONE: Record<ApplicationStatus, CalloutTone> = {
  [ApplicationStatus.NEW]: 'navy',
  [ApplicationStatus.UNDER_REVIEW]: 'navy',
  [ApplicationStatus.SHORTLISTED]: 'yellow',
  [ApplicationStatus.INTERVIEW_SCHEDULED]: 'yellow',
  [ApplicationStatus.SELECTED]: 'success',
  [ApplicationStatus.REJECTED]: 'navy',
  [ApplicationStatus.WITHDRAWN]: 'navy',
}

export function getPublicPortalUrl(path = ''): string | undefined {
  const origin = env.CORS_ORIGIN?.trim().replace(/\/+$/, '')
  if (
    !origin ||
    !origin.startsWith('https://') ||
    /^https:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/i.test(origin)
  ) {
    return undefined
  }
  const normalizedPath = path ? (path.startsWith('/') ? path : `/${path}`) : ''
  return `${origin}${normalizedPath}`
}

export function buildCandidateRegistrationEmail(details: {
  fullName: string
  email: string
  qualification: string
  experienceType: string
  currentLocation: string
  portalUrl?: string
}): RenderedEmailContent {
  const loginUrl = details.portalUrl ?? getPublicPortalUrl('/login')
  return renderAdnvBrandedEmail({
    subject: 'Welcome to ADNV Enterprises – Candidate Registration Confirmed',
    previewText: `Welcome ${details.fullName}! Your candidate profile with ADNV Enterprises has been created.`,
    categoryLabel: 'Candidate Registration',
    heading: 'Welcome to ADNV Enterprises',
    greeting: `Hello ${details.fullName},`,
    introParagraphs: [
      'Thank you for registering with ADNV Enterprises. Your candidate account has been created and is currently queued for profile verification.',
    ],
    detailsTitle: 'Registration Summary',
    detailsRows: [
      { label: 'Candidate Name', value: details.fullName },
      { label: 'Registered Email', value: details.email },
      { label: 'Qualification', value: details.qualification },
      {
        label: 'Experience Level',
        value: details.experienceType === 'FRESHER' ? 'Fresher' : 'Experienced',
      },
      { label: 'Current Location', value: details.currentLocation },
      { label: 'Account Status', value: 'Pending Verification', badgeTone: 'yellow' },
    ],
    callout: {
      title: 'What Happens Next',
      tone: 'navy',
      body: 'Once our team completes your profile review, you will be matched with relevant opportunities across our partner employers. You can sign in to track your profile and applications anytime.',
    },
    ...(loginUrl
      ? {
          cta: {
            label: 'Access Candidate Portal',
            url: loginUrl,
          },
        }
      : {}),
    footerNote:
      'You received this email because a candidate profile was registered using this email address on ADNV Enterprises.',
  })
}

export function buildApplicationSubmittedCandidateEmail(details: {
  applicationId: string
  candidateName: string
  jobTitle: string
  companyName: string
  trackingUrl?: string
}): RenderedEmailContent {
  const trackingUrl = details.trackingUrl ?? getPublicPortalUrl('/candidate/applications')
  return renderAdnvBrandedEmail({
    subject: `Application received: ${details.jobTitle}`,
    previewText: `We received your application for ${details.jobTitle} at ${details.companyName}.`,
    categoryLabel: 'Application Confirmation',
    heading: 'Job Application Submitted',
    greeting: `Hello ${details.candidateName},`,
    introParagraphs: [
      `We received your application for ${details.jobTitle} at ${details.companyName}.`,
    ],
    detailsTitle: 'Application Details',
    detailsRows: [
      { label: 'Position Applied', value: details.jobTitle },
      { label: 'Company', value: details.companyName },
      { label: 'Application Status', value: 'Received', badgeTone: 'yellow' },
      { label: 'Reference ID', value: details.applicationId, monospace: true },
    ],
    callout: {
      title: 'Next Steps',
      tone: 'navy',
      body: 'The ADNV recruitment team will review your application. Please keep this reference ID for your records.',
    },
    ...(trackingUrl
      ? {
          cta: {
            label: 'Track Your Application',
            url: trackingUrl,
          },
        }
      : {}),
    footerNote:
      'This is an automated confirmation regarding your job application submitted through ADNV Enterprises.',
  })
}

export function buildApplicationSubmittedStaffEmail(details: {
  applicationId: string
  jobTitle: string
  companyName: string
  candidateName: string
  candidateEmail: string
  candidateMobile: string
  currentLocation: string
  qualification: string
  experienceLevel: string
  skills: string[]
  resumeFileName: string
  coverLetter: string | null
}): RenderedEmailContent {
  return renderAdnvBrandedEmail({
    subject: `New application: ${details.jobTitle}`,
    previewText: `New application from ${details.candidateName} for ${details.jobTitle} at ${details.companyName}.`,
    categoryLabel: 'New Candidate Application',
    heading: 'New Job Application Received',
    greeting: 'Hello Recruitment Team,',
    introParagraphs: [
      `A new application was submitted for ${details.jobTitle} at ${details.companyName}.`,
    ],
    detailsTitle: 'Candidate & Application Summary',
    detailsRows: [
      { label: 'Application Reference', value: details.applicationId, monospace: true },
      { label: 'Candidate', value: details.candidateName },
      { label: 'Email', value: details.candidateEmail },
      { label: 'Mobile', value: details.candidateMobile },
      { label: 'Current Location', value: details.currentLocation },
      { label: 'Qualification', value: details.qualification },
      { label: 'Experience', value: details.experienceLevel },
      {
        label: 'Skills',
        value: details.skills.length ? details.skills.join(', ') : 'Not specified',
      },
      { label: 'Resume Attached', value: details.resumeFileName },
    ],
    ...(details.coverLetter
      ? {
          extraSections: [
            {
              heading: 'Cover Letter',
              body: details.coverLetter,
            },
          ],
        }
      : {}),
    footerNote:
      'This is an automated application notification generated by the ADNV Enterprises recruitment platform.',
  })
}

export function buildApplicationStatusUpdateEmail(details: {
  applicationId: string
  candidateName: string
  jobTitle: string
  companyName: string
  previousStatus: ApplicationStatus
  newStatus: ApplicationStatus
  trackingUrl?: string
  interviewLink?: string
  interviewDateTime?: string
  interviewLocation?: string
}): RenderedEmailContent {
  const previousStatusLabel = APPLICATION_STATUS_LABELS[details.previousStatus]
  const newStatusLabel = APPLICATION_STATUS_LABELS[details.newStatus]
  const guidance = APPLICATION_STATUS_GUIDANCE[details.newStatus]
  const trackingUrl = details.trackingUrl ?? getPublicPortalUrl('/candidate/applications')

  const detailsRows: EmailDetailRow[] = [
    { label: 'Job Title', value: details.jobTitle },
    { label: 'Company', value: details.companyName },
    { label: 'Previous Status', value: previousStatusLabel },
    {
      label: 'New Status',
      value: newStatusLabel,
      badgeTone: APPLICATION_STATUS_BADGE_TONE[details.newStatus],
    },
    ...(details.interviewDateTime
      ? [{ label: 'Interview Schedule', value: details.interviewDateTime }]
      : []),
    ...(details.interviewLocation
      ? [{ label: 'Interview Location', value: details.interviewLocation }]
      : []),
    { label: 'Reference ID', value: details.applicationId, monospace: true },
  ]

  const primaryActionUrl = details.interviewLink ?? trackingUrl
  const primaryActionLabel = details.interviewLink
    ? 'Join / View Interview Details'
    : 'View Application Status'

  return renderAdnvBrandedEmail({
    subject: `Application status updated: ${newStatusLabel} – ${details.jobTitle}`,
    previewText: `Your application for ${details.jobTitle} at ${details.companyName} is now ${newStatusLabel}.`,
    categoryLabel: 'Application Status Update',
    heading: `Application Status: ${newStatusLabel}`,
    greeting: `Hello ${details.candidateName},`,
    introParagraphs: [
      `The status of your application for ${details.jobTitle} at ${details.companyName} has been updated.`,
    ],
    detailsTitle: 'Status Summary',
    detailsRows,
    callout: {
      title: 'Update Details',
      tone: APPLICATION_STATUS_CALLOUT_TONE[details.newStatus],
      body: guidance,
    },
    ...(primaryActionUrl
      ? {
          cta: {
            label: primaryActionLabel,
            url: primaryActionUrl,
          },
        }
      : {}),
    footerNote:
      'This is an automated notification regarding your job application with ADNV Enterprises.',
  })
}

export function buildInterviewInvitationEmail(details: {
  candidateName: string
  jobTitle: string
  companyName: string
  interviewDateTime: string
  interviewMode: 'Online' | 'In-Person' | 'Phone'
  interviewLocationOrPlatform: string
  interviewLink?: string
  interviewer?: string
  instructions?: string
  applicationId?: string
}): RenderedEmailContent {
  return renderAdnvBrandedEmail({
    subject: `Interview Invitation: ${details.jobTitle} – ${details.companyName}`,
    previewText: `You are invited for an interview for ${details.jobTitle} on ${details.interviewDateTime}.`,
    categoryLabel: 'Interview Scheduling',
    heading: 'Interview Invitation',
    greeting: `Hello ${details.candidateName},`,
    introParagraphs: [
      `We are pleased to invite you to an interview for the ${details.jobTitle} position at ${details.companyName}.`,
    ],
    detailsTitle: 'Interview Schedule',
    detailsRows: [
      { label: 'Position', value: details.jobTitle },
      { label: 'Company', value: details.companyName },
      { label: 'Date & Time', value: details.interviewDateTime },
      { label: 'Interview Mode', value: details.interviewMode, badgeTone: 'yellow' },
      { label: 'Location / Platform', value: details.interviewLocationOrPlatform },
      ...(details.interviewer ? [{ label: 'Interviewer', value: details.interviewer }] : []),
      ...(details.applicationId
        ? [{ label: 'Reference ID', value: details.applicationId, monospace: true }]
        : []),
    ],
    ...(details.instructions
      ? {
          callout: {
            title: 'Preparation Instructions',
            tone: 'navy',
            body: details.instructions,
          },
        }
      : {}),
    ...(details.interviewLink
      ? {
          cta: {
            label: 'Join Interview Session',
            url: details.interviewLink,
            helperText: 'Keep this interview link handy and join 5–10 minutes before your scheduled slot:',
          },
        }
      : {}),
    footerNote:
      'This interview invitation was sent by ADNV Enterprises regarding your active job application.',
  })
}

export function buildInterviewReminderEmail(details: {
  candidateName: string
  jobTitle: string
  companyName: string
  interviewDateTime: string
  interviewMode: 'Online' | 'In-Person' | 'Phone'
  interviewLocationOrPlatform: string
  interviewLink?: string
  applicationId?: string
}): RenderedEmailContent {
  return renderAdnvBrandedEmail({
    subject: `Interview Reminder: ${details.jobTitle} on ${details.interviewDateTime}`,
    previewText: `Reminder: Your interview for ${details.jobTitle} is scheduled for ${details.interviewDateTime}.`,
    categoryLabel: 'Interview Reminder',
    heading: 'Upcoming Interview Reminder',
    greeting: `Hello ${details.candidateName},`,
    introParagraphs: [
      `This is a friendly reminder about your upcoming interview for ${details.jobTitle} at ${details.companyName}.`,
    ],
    detailsTitle: 'Scheduled Details',
    detailsRows: [
      { label: 'Position', value: details.jobTitle },
      { label: 'Company', value: details.companyName },
      { label: 'Date & Time', value: details.interviewDateTime },
      { label: 'Mode', value: details.interviewMode, badgeTone: 'yellow' },
      { label: 'Location / Platform', value: details.interviewLocationOrPlatform },
      ...(details.applicationId
        ? [{ label: 'Reference ID', value: details.applicationId, monospace: true }]
        : []),
    ],
    callout: {
      title: 'Checklist Before You Join',
      tone: 'yellow',
      body: 'Please keep a copy of your updated resume and a valid government ID ready. Reply to this email if you need to reschedule.',
    },
    ...(details.interviewLink
      ? {
          cta: {
            label: 'Open Interview Link',
            url: details.interviewLink,
          },
        }
      : {}),
    footerNote:
      'This interview reminder was sent by ADNV Enterprises regarding your scheduled interview.',
  })
}

export function buildSelectionOfferEmail(details: {
  candidateName: string
  jobTitle: string
  companyName: string
  applicationId: string
  joiningDate?: string
  workLocation?: string
  offerSummary?: string
  offerResponseUrl?: string
}): RenderedEmailContent {
  return renderAdnvBrandedEmail({
    subject: `Selection & Offer Update: ${details.jobTitle} – ${details.companyName}`,
    previewText: `Congratulations ${details.candidateName}! You have been selected for ${details.jobTitle}.`,
    categoryLabel: 'Selection & Offer',
    heading: 'Congratulations on Your Selection',
    greeting: `Hello ${details.candidateName},`,
    introParagraphs: [
      `Congratulations! We are delighted to inform you that you have been selected for the ${details.jobTitle} role with ${details.companyName}.`,
    ],
    detailsTitle: 'Selection Summary',
    detailsRows: [
      { label: 'Position', value: details.jobTitle },
      { label: 'Company', value: details.companyName },
      { label: 'Selection Status', value: 'Selected', badgeTone: 'success' },
      ...(details.joiningDate ? [{ label: 'Expected Joining', value: details.joiningDate }] : []),
      ...(details.workLocation ? [{ label: 'Work Location', value: details.workLocation }] : []),
      { label: 'Reference ID', value: details.applicationId, monospace: true },
    ],
    callout: {
      title: 'Next Steps & Onboarding',
      tone: 'success',
      body:
        details.offerSummary ??
        'Our recruitment and onboarding team will coordinate with you regarding offer documentation and joining formalities.',
    },
    ...(details.offerResponseUrl
      ? {
          cta: {
            label: 'Review Offer Details',
            url: details.offerResponseUrl,
          },
        }
      : {}),
    footerNote:
      'This selection communication was sent by ADNV Enterprises on behalf of our recruitment team.',
  })
}

export function buildPasswordResetEmail(details: {
  recipientName: string
  resetUrl: string
  expiresInMinutes?: number
}): RenderedEmailContent {
  const expires = details.expiresInMinutes ?? 30
  return renderAdnvBrandedEmail({
    subject: 'Reset Your ADNV Enterprises Password',
    previewText: 'Use the secure link inside to reset your ADNV Enterprises account password.',
    categoryLabel: 'Account Security',
    heading: 'Password Reset Request',
    greeting: `Hello ${details.recipientName},`,
    introParagraphs: [
      'We received a request to reset the password for your ADNV Enterprises account.',
    ],
    cta: {
      label: 'Reset Password',
      url: details.resetUrl,
      helperText: `This link will expire in ${expires} minutes. If the button does not work, open this link directly:`,
    },
    callout: {
      title: 'Security Notice',
      tone: 'yellow',
      body: 'If you did not request a password reset, you can safely ignore this email. Your account password will remain unchanged.',
    },
    footerNote:
      'This security email was sent by ADNV Enterprises in response to a password recovery request.',
  })
}

export function buildAccountVerificationEmail(details: {
  recipientName: string
  verificationUrl: string
  expiresInHours?: number
}): RenderedEmailContent {
  const expires = details.expiresInHours ?? 24
  return renderAdnvBrandedEmail({
    subject: 'Verify Your Email Address – ADNV Enterprises',
    previewText: 'Confirm your email address to activate your ADNV Enterprises account.',
    categoryLabel: 'Account Verification',
    heading: 'Verify Your Email Address',
    greeting: `Hello ${details.recipientName},`,
    introParagraphs: [
      'Please confirm your email address to verify your ADNV Enterprises account and receive important recruitment updates.',
    ],
    cta: {
      label: 'Verify Email Address',
      url: details.verificationUrl,
      helperText: `This verification link remains valid for ${expires} hours. Copy and open the URL below if needed:`,
    },
    callout: {
      title: 'Why Verification Matters',
      tone: 'navy',
      body: 'Verifying your email ensures you never miss interview invitations, shortlisting updates, or offer communications.',
    },
    footerNote:
      'This verification message was sent to confirm ownership of your email address on ADNV Enterprises.',
  })
}

export function buildCandidateOnboardingEmail(details: {
  candidateName: string
  subject: string
  heading: string
  categoryLabel?: string
  messageParagraphs: string[]
  detailsTitle?: string
  detailsRows?: EmailDetailRow[]
  actionLabel?: string
  actionUrl?: string
}): RenderedEmailContent {
  return renderAdnvBrandedEmail({
    subject: details.subject,
    previewText: details.heading,
    categoryLabel: details.categoryLabel ?? 'Recruitment & Onboarding',
    heading: details.heading,
    greeting: `Hello ${details.candidateName},`,
    introParagraphs: details.messageParagraphs,
    ...(details.detailsTitle ? { detailsTitle: details.detailsTitle } : {}),
    ...(details.detailsRows ? { detailsRows: details.detailsRows } : {}),
    ...(details.actionLabel && details.actionUrl
      ? {
          cta: {
            label: details.actionLabel,
            url: details.actionUrl,
          },
        }
      : {}),
    footerNote:
      'This recruitment communication was sent by ADNV Enterprises.',
  })
}

export function buildHiringRequirementAdminEmail(
  requestId: string,
  details: CreatePublicHiringRequestInput,
): RenderedEmailContent {
  const employmentType = details.employmentType.replace(/_/g, ' ').toLowerCase()
  return renderAdnvBrandedEmail({
    subject: `New hiring requirement: ${details.jobTitle} - ${details.companyName}`,
    previewText: `New hiring requirement from ${details.companyName} for ${details.jobTitle}.`,
    categoryLabel: 'Employer Hiring Requirement',
    heading: 'New Hiring Requirement Submitted',
    greeting: 'Hello ADNV Recruitment Team,',
    introParagraphs: [
      'A new hiring requirement was submitted through the ADNV Enterprises website.',
    ],
    detailsTitle: 'Requirement Overview',
    detailsRows: [
      { label: 'Request Reference', value: requestId, monospace: true },
      { label: 'Company', value: details.companyName },
      { label: 'Contact Person', value: details.contactPerson },
      { label: 'Official Email', value: details.officialEmail },
      { label: 'Mobile', value: details.mobile },
      { label: 'Company Location', value: details.companyLocation },
      { label: 'Company Website', value: details.companyWebsite ?? 'Not provided' },
      { label: 'Position', value: details.jobTitle },
      { label: 'Industry', value: details.industry },
      { label: 'Openings', value: String(details.openings) },
      { label: 'Employment Type', value: employmentType },
      { label: 'Qualification', value: details.qualification },
      { label: 'Experience', value: details.experience },
      { label: 'Salary Range', value: details.salaryRange ?? 'Not provided' },
      { label: 'Job Location', value: details.jobLocation },
      { label: 'Required Skills', value: details.requiredSkills ?? 'Not provided' },
    ],
    extraSections: [
      {
        heading: 'Job Description / Responsibilities',
        body: details.jobDescription,
      },
      ...(details.additionalMessage
        ? [{ heading: 'Additional Message', body: details.additionalMessage }]
        : []),
    ],
    footerNote:
      'This notification was automatically generated from the ADNV Enterprises employer hiring form.',
  })
}

export function buildHiringRequirementSubmitterEmail(
  requestId: string,
  details: CreatePublicHiringRequestInput,
): RenderedEmailContent {
  return renderAdnvBrandedEmail({
    subject: `We received your hiring requirement - ${details.jobTitle}`,
    previewText: `We received your hiring requirement for ${details.jobTitle} from ${details.companyName}.`,
    categoryLabel: 'Employer Confirmation',
    heading: 'Hiring Requirement Received',
    greeting: `Hello ${details.contactPerson},`,
    introParagraphs: [
      `We received your hiring requirement for ${details.jobTitle} from ${details.companyName}.`,
    ],
    detailsTitle: 'Submission Summary',
    detailsRows: [
      { label: 'Company', value: details.companyName },
      { label: 'Position', value: details.jobTitle },
      { label: 'Industry', value: details.industry },
      { label: 'Openings', value: String(details.openings) },
      { label: 'Status', value: 'Submitted', badgeTone: 'yellow' },
      { label: 'Request Reference', value: requestId, monospace: true },
    ],
    callout: {
      title: 'What Happens Next',
      tone: 'navy',
      body: 'The ADNV Enterprises recruitment team will review your requirement and contact you shortly.',
    },
    footerNote:
      'This automated confirmation was sent regarding your employer hiring request with ADNV Enterprises.',
  })
}
