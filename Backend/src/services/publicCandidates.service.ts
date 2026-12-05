import bcrypt from 'bcryptjs'
import { prisma } from '../config/prisma.js'
import {
  CandidateStatus,
  UserRole,
} from '../generated/prisma/enums.js'
import { HttpError } from '../utils/http-error.js'
import type { CandidateRegistrationInput } from '../validators/publicCandidates.validator.js'
import { buildCandidateRegistrationEmail } from './emailTemplates.service.js'
import { sendSmtpEmail } from './smtpEmail.service.js'

export async function registerCandidate(
  input: CandidateRegistrationInput,
): Promise<{ fullName: string; status: 'PENDING_VERIFICATION' }> {
  const passwordHash = await bcrypt.hash(input.password, 12)

  return prisma.$transaction(async (transaction) => {
    const existingUser = await transaction.user.findFirst({
      where: { email: { equals: input.email, mode: 'insensitive' } },
      select: { id: true },
    })
    if (existingUser) {
      throw new HttpError(
        409,
        'EMAIL_ALREADY_REGISTERED',
        'An account with this email address already exists.',
      )
    }

    const createdUser = await transaction.user.create({
      data: {
        email: input.email,
        mobile: input.mobile,
        passwordHash,
        role: UserRole.CANDIDATE,
        termsAcceptedAt: new Date(),
        candidateProfile: {
          create: {
            fullName: input.fullName,
            currentLocation: input.currentLocation,
            experienceType: input.experienceType,
            status: CandidateStatus.PENDING_VERIFICATION,
            educations: {
              create: { qualification: input.qualification },
            },
          },
        },
      },
      select: { id: true },
    })

    return {
      userId: createdUser.id,
      fullName: input.fullName,
      status: 'PENDING_VERIFICATION' as const,
    }
  }).then(async (registered) => {
    try {
      const emailContent = buildCandidateRegistrationEmail({
        fullName: input.fullName,
        email: input.email,
        qualification: input.qualification,
        experienceType: input.experienceType,
        currentLocation: input.currentLocation,
      })
      await sendSmtpEmail({
        context: 'Candidate registration',
        referenceId: registered.userId,
        recipientType: 'candidate',
        to: input.email,
        subject: emailContent.subject,
        text: emailContent.text,
        html: emailContent.html,
      })
    } catch {
      console.error('Candidate registration email delivery failed unexpectedly.', {
        referenceId: registered.userId,
        recipientType: 'candidate',
      })
    }

    return {
      fullName: registered.fullName,
      status: registered.status,
    }
  })
}
