import { RequirementStatus } from '../generated/prisma/enums.js'
import { prisma } from '../config/prisma.js'
import type { CreatePublicHiringRequestInput } from '../validators/publicHiringRequests.validator.js'
import { sendPublicHiringRequestEmails } from './publicHiringRequestEmail.service.js'
import type { EmailDeliveryStatus } from './smtpEmail.service.js'

export async function createPublicHiringRequest(
  input: CreatePublicHiringRequestInput,
): Promise<{
  id: string
  status: RequirementStatus
  emailNotifications: {
    admin: EmailDeliveryStatus
    submitter: EmailDeliveryStatus
  }
}> {
  const request = await prisma.publicHiringRequest.create({
    data: {
      companyName: input.companyName,
      contactPerson: input.contactPerson,
      officialEmail: input.officialEmail,
      mobile: input.mobile,
      companyLocation: input.companyLocation,
      companyWebsite: input.companyWebsite || null,
      jobTitle: input.jobTitle,
      industry: input.industry,
      openings: input.openings,
      employmentType: input.employmentType,
      qualification: input.qualification,
      experience: input.experience,
      salaryRange: input.salaryRange || null,
      jobLocation: input.jobLocation,
      jobDescription: input.jobDescription,
      requiredSkills: input.requiredSkills || null,
      additionalMessage: input.additionalMessage || null,
      consentAcceptedAt: new Date(),
      status: RequirementStatus.SUBMITTED,
    },
    select: { id: true, status: true },
  })

  const emailNotifications = await sendPublicHiringRequestEmails(request.id, input)
  return { ...request, emailNotifications }
}
