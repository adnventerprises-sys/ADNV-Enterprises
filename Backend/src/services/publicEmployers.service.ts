import bcrypt from 'bcryptjs'
import { prisma } from '../config/prisma.js'
import { EmployerStatus, UserRole } from '../generated/prisma/enums.js'
import { HttpError } from '../utils/http-error.js'
import type { EmployerRegistrationInput } from '../validators/publicEmployers.validator.js'

export async function registerEmployer(
  input: EmployerRegistrationInput,
): Promise<{ companyName: string; status: 'PENDING_VERIFICATION' }> {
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

    await transaction.user.create({
      data: {
        email: input.email,
        mobile: input.mobile,
        passwordHash,
        role: UserRole.EMPLOYER,
        termsAcceptedAt: new Date(),
        employerProfile: {
          create: {
            companyName: input.companyName,
            companyLocation: input.location,
            contactPerson: input.contactPerson,
            status: EmployerStatus.PENDING_VERIFICATION,
          },
        },
      },
    })

    return {
      companyName: input.companyName,
      status: 'PENDING_VERIFICATION',
    }
  })
}
