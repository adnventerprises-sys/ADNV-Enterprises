import { Prisma } from '../generated/prisma/client.js'
import { EmployerStatus } from '../generated/prisma/enums.js'
import { prisma } from '../config/prisma.js'
import { HttpError } from '../utils/http-error.js'
import type {
  AdminEmployerRecord,
  AdminEmployerStatistics,
  AdminEmployerStatus,
} from '../types/adminEmployers.types.js'
import { toAdminEmployerStatus } from '../types/adminEmployers.types.js'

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
