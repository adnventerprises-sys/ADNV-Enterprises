import { Prisma } from '../generated/prisma/client.js'
import {
  EnquiryStatus,
} from '../generated/prisma/enums.js'
import { prisma } from '../config/prisma.js'
import { HttpError } from '../utils/http-error.js'
import {
  toAdminEnquiryStatus,
  toAdminEnquiryType,
  type AdminEnquiryRecord,
  type AdminEnquiryStatistics,
} from '../types/adminEnquiries.types.js'
import type {
  AdminEnquiryListQuery,
  CreatePublicEnquiryInput,
  UpdateEnquiryInput,
} from '../validators/enquiries.validator.js'

function toRecord(enquiry: {
  id: string
  fullName: string
  email: string
  mobile: string
  enquiryType: Parameters<typeof toAdminEnquiryType>[0]
  subject: string
  message: string
  submittedAt: Date
  status: EnquiryStatus
  internalNotes: string | null
  responseNotes: string | null
}): AdminEnquiryRecord {
  return {
    id: enquiry.id,
    fullName: enquiry.fullName,
    email: enquiry.email,
    mobile: enquiry.mobile,
    enquiryType: toAdminEnquiryType(enquiry.enquiryType),
    subject: enquiry.subject,
    message: enquiry.message,
    submissionDate: enquiry.submittedAt.toISOString(),
    status: toAdminEnquiryStatus(enquiry.status),
    internalNotes: enquiry.internalNotes,
    responseNotes: enquiry.responseNotes,
  }
}

export async function createPublicEnquiry(
  input: CreatePublicEnquiryInput,
): Promise<{ id: string; status: 'NEW' }> {
  const enquiry = await prisma.contactEnquiry.create({
    data: {
      fullName: input.fullName,
      email: input.email,
      mobile: input.mobile,
      enquiryType: input.enquiryType,
      subject: input.subject,
      message: input.message,
      consentAcceptedAt: new Date(),
      status: EnquiryStatus.NEW,
    },
    select: { id: true, status: true },
  })
  return { id: enquiry.id, status: 'NEW' }
}

export async function listAdminEnquiries(
  query: AdminEnquiryListQuery,
): Promise<{ enquiries: AdminEnquiryRecord[]; total: number }> {
  const where: Prisma.ContactEnquiryWhereInput = {
    ...(query.name
      ? { fullName: { contains: query.name, mode: 'insensitive' } }
      : {}),
    ...(query.email
      ? { email: { contains: query.email, mode: 'insensitive' } }
      : {}),
    ...(query.subject
      ? { subject: { contains: query.subject, mode: 'insensitive' } }
      : {}),
    ...(query.enquiryType ? { enquiryType: query.enquiryType } : {}),
    ...(query.status ? { status: query.status } : {}),
    ...(query.date
      ? {
          submittedAt: {
            gte: new Date(`${query.date}T00:00:00.000Z`),
            lt: new Date(
              new Date(`${query.date}T00:00:00.000Z`).getTime() + 24 * 60 * 60 * 1000,
            ),
          },
        }
      : {}),
  }
  const order = query.sort === 'oldest' ? 'asc' : 'desc'
  const [total, records] = await Promise.all([
    prisma.contactEnquiry.count({ where }),
    prisma.contactEnquiry.findMany({
      where,
      orderBy: [{ submittedAt: order }, { id: order }],
    }),
  ])
  return { enquiries: records.map(toRecord), total }
}

export async function getAdminEnquiry(id: string): Promise<AdminEnquiryRecord> {
  const enquiry = await prisma.contactEnquiry.findUnique({ where: { id } })
  if (!enquiry) {
    throw new HttpError(404, 'ENQUIRY_NOT_FOUND', 'Contact enquiry was not found.')
  }
  return toRecord(enquiry)
}

export async function getAdminEnquiryStatistics(): Promise<AdminEnquiryStatistics> {
  const counts = await prisma.contactEnquiry.groupBy({
    by: ['status'],
    _count: { _all: true },
  })
  const countFor = (status: EnquiryStatus) =>
    counts.find((item) => item.status === status)?._count._all ?? 0
  return {
    totalEnquiries: counts.reduce((total, item) => total + item._count._all, 0),
    newEnquiries: countFor(EnquiryStatus.NEW),
    inProgress: countFor(EnquiryStatus.IN_PROGRESS),
    resolved: countFor(EnquiryStatus.RESOLVED),
  }
}

export async function updateAdminEnquiry(
  id: string,
  input: UpdateEnquiryInput,
): Promise<AdminEnquiryRecord> {
  try {
    const enquiry = await prisma.contactEnquiry.update({
      where: { id },
      data: input,
    })
    return toRecord(enquiry)
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2025'
    ) {
      throw new HttpError(404, 'ENQUIRY_NOT_FOUND', 'Contact enquiry was not found.')
    }
    throw error
  }
}
