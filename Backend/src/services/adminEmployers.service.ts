import bcrypt from 'bcryptjs'
import { randomBytes } from 'node:crypto'
import { Prisma } from '../generated/prisma/client.js'
import { EmployerStatus, UserRole } from '../generated/prisma/enums.js'
import { prisma } from '../config/prisma.js'
import { HttpError } from '../utils/http-error.js'
import type {
  AdminEmployerRecord,
  AdminEmployerStatistics,
  AdminEmployerStatus,
} from '../types/adminEmployers.types.js'
import { toAdminEmployerStatus } from '../types/adminEmployers.types.js'
import type { CreateAdminEmployerInput } from '../validators/adminEmployers.validator.js'

const employerInclude = {
  user: { select: { email: true, mobile: true } },
} satisfies Prisma.EmployerProfileInclude

type EmployerWithUser = Prisma.EmployerProfileGetPayload<{
  include: typeof employerInclude
}>

const statusByLabel: Record<AdminEmployerStatus, EmployerStatus> = {
  Active: EmployerStatus.ACTIVE,
  'Pending Verification': EmployerStatus.PENDING_VERIFICATION,
  Inactive: EmployerStatus.INACTIVE,
  Suspended: EmployerStatus.SUSPENDED,
  Rejected: EmployerStatus.REJECTED,
}

function toAdminEmployer(employer: EmployerWithUser): AdminEmployerRecord {
  const status = toAdminEmployerStatus(employer.status)
  return {
    id: employer.id,
    companyName: employer.companyName,
    companyWebsite: employer.companyWebsite ?? undefined,
    industry: employer.industry ?? '',
    companyType: employer.companyType ?? '',
    companySize: employer.companySize ?? undefined,
    yearEstablished: employer.yearEstablished ?? undefined,
    description: employer.aboutCompany ?? undefined,
    contactPerson: employer.contactPerson,
    designation: employer.designation ?? undefined,
    officialEmail: employer.user.email,
    mobile: employer.user.mobile ?? employer.alternateMobile ?? '',
    country: employer.country ?? undefined,
    state: employer.state ?? undefined,
    city: employer.city ?? undefined,
    area: employer.locality ?? undefined,
    pinCode: employer.pinCode ?? undefined,
    completeAddress: employer.completeAddress ?? undefined,
    location: employer.companyLocation,
    registrationDate: employer.createdAt.toISOString().slice(0, 10),
    verificationStatus: status,
    status,
  }
}

export async function getAdminEmployers(): Promise<AdminEmployerRecord[]> {
  const employers = await prisma.employerProfile.findMany({
    include: employerInclude,
    orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
  })
  return employers.map(toAdminEmployer)
}

export async function getAdminEmployerStatistics(): Promise<AdminEmployerStatistics> {
  const [
    totalEmployers,
    activeEmployers,
    pendingVerification,
    inactiveEmployers,
  ] = await Promise.all([
    prisma.employerProfile.count(),
    prisma.employerProfile.count({ where: { status: EmployerStatus.ACTIVE } }),
    prisma.employerProfile.count({
      where: { status: EmployerStatus.PENDING_VERIFICATION },
    }),
    prisma.employerProfile.count({
      where: {
        status: {
          in: [EmployerStatus.INACTIVE, EmployerStatus.SUSPENDED, EmployerStatus.REJECTED],
        },
      },
    }),
  ])
  return {
    totalEmployers,
    activeEmployers,
    pendingVerification,
    inactiveEmployers,
  }
}

export async function updateAdminEmployerStatus(
  id: string,
  status: AdminEmployerStatus,
): Promise<AdminEmployerRecord> {
  try {
    const employer = await prisma.employerProfile.update({
      where: { id },
      data: { status: statusByLabel[status] },
      include: employerInclude,
    })
    return toAdminEmployer(employer)
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2025'
    ) {
      throw new HttpError(404, 'EMPLOYER_NOT_FOUND', 'Employer was not found.')
    }
    throw error
  }
}

export async function createAdminEmployer(
  input: CreateAdminEmployerInput,
): Promise<AdminEmployerRecord> {
  // Generate a random hash for admin-created employer accounts so the User relation
  // has a valid non-guessable credential without requiring an admin-chosen password.
  const passwordHash = await bcrypt.hash(randomBytes(32).toString('hex'), 12)

  try {
    const employer = await prisma.$transaction(
      async (transaction) => {
        const existingUser = await transaction.user.findFirst({
          where: { email: { equals: input.officialEmail, mode: 'insensitive' } },
          select: { id: true },
        })
        if (existingUser) {
          throw new HttpError(
            409,
            'EMAIL_ALREADY_REGISTERED',
            'An account with this official email address already exists.',
          )
        }

        const user = await transaction.user.create({
          data: {
            email: input.officialEmail,
            mobile: input.mobile,
            passwordHash,
            role: UserRole.EMPLOYER,
            employerProfile: {
              create: {
                companyName: input.companyName,
                companyLocation: input.companyLocation,
                contactPerson: input.contactPerson,
                industry: input.industry ?? null,
                companyType: input.companyType ?? null,
                companyWebsite: input.companyWebsite ?? null,
                designation: input.designation ?? null,
                aboutCompany: input.aboutCompany ?? null,
                status: statusByLabel[input.status],
              },
            },
          },
          select: {
            employerProfile: {
              include: employerInclude,
            },
          },
        })

        if (!user.employerProfile) {
          throw new HttpError(
            500,
            'EMPLOYER_CREATION_FAILED',
            'Employer profile could not be created.',
          )
        }

        return user.employerProfile
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    )

    return toAdminEmployer(employer)
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2002') {
        throw new HttpError(
          409,
          'EMAIL_ALREADY_REGISTERED',
          'An account with this official email address already exists.',
        )
      }
      if (error.code === 'P2034') {
        throw new HttpError(
          409,
          'CONCURRENT_UPDATE',
          'The request conflicted with another update. Please retry.',
        )
      }
    }
    throw error
  }
}
