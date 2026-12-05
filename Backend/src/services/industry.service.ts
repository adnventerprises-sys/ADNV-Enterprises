import { Prisma } from '../generated/prisma/client.js'
import { CatalogStatus } from '../generated/prisma/enums.js'
import { prisma } from '../config/prisma.js'
import { HttpError } from '../utils/http-error.js'
import type { IndustryStatus } from '../types/industry.types.js'
import { toIndustryResponse } from '../types/industry.types.js'
import type {
  CreateIndustryInput,
  IndustryListQuery,
  IndustryStatusUpdateInput,
  UpdateIndustryInput,
} from '../validators/industry.validator.js'

type IndustryTextReference = {
  source: string
  label: string
  count: number
}

function statusToDatabase(status: IndustryStatus): CatalogStatus {
  return status === 'Active' ? CatalogStatus.ACTIVE : CatalogStatus.INACTIVE
}

function normalizeIndustryLabel(label: string): string {
  const trimmed = label.trim().toLowerCase()
  const normalized = trimmed.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  return normalized || trimmed
}

function throwWriteError(error: unknown): never {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') {
      throw new HttpError(
        409,
        'DUPLICATE_INDUSTRY',
        'An industry with this name or slug already exists.',
      )
    }
    if (error.code === 'P2003') {
      throw new HttpError(
        409,
        'INDUSTRY_IN_USE',
        'This industry is referenced by existing records and cannot be deleted. Deactivate it instead.',
      )
    }
    if (error.code === 'P2025') {
      throw new HttpError(404, 'INDUSTRY_NOT_FOUND', 'Industry was not found.')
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

async function ensureUniqueIndustry(
  client: Prisma.TransactionClient,
  name: string,
  slug: string,
  excludedId?: string,
): Promise<void> {
  const duplicate = await client.industry.findFirst({
    where: {
      ...(excludedId ? { id: { not: excludedId } } : {}),
      OR: [
        { name: { equals: name, mode: 'insensitive' } },
        { slug: { equals: slug, mode: 'insensitive' } },
      ],
    },
    select: { id: true },
  })

  if (duplicate) {
    throw new HttpError(
      409,
      'DUPLICATE_INDUSTRY',
      'An industry with this name or slug already exists.',
    )
  }
}

async function getIndustryTextReferences(
  client: Prisma.TransactionClient,
): Promise<IndustryTextReference[]> {
  // Run sequentially on the transaction client to avoid queueing concurrent queries on one pg connection.
  const jobs = await client.job.groupBy({ by: ['industry'], _count: { _all: true } })
  const employerProfiles = await client.employerProfile.groupBy({
    by: ['industry'],
    _count: { _all: true },
  })
  const employerRequirements = await client.employerRequirement.groupBy({
    by: ['industry'],
    _count: { _all: true },
  })
  const publicHiringRequests = await client.publicHiringRequest.groupBy({
    by: ['industry'],
    _count: { _all: true },
  })

  return [
    ...jobs.map((item) => ({ source: 'jobs', label: item.industry, count: item._count._all })),
    ...employerProfiles.flatMap((item) =>
      item.industry
        ? [{ source: 'employerProfiles', label: item.industry, count: item._count._all }]
        : [],
    ),
    ...employerRequirements.flatMap((item) =>
      item.industry
        ? [{ source: 'employerRequirements', label: item.industry, count: item._count._all }]
        : [],
    ),
    ...publicHiringRequests.flatMap((item) =>
      item.industry
        ? [{ source: 'publicHiringRequests', label: item.industry, count: item._count._all }]
        : [],
    ),
  ].filter((reference) => reference.label.trim().length > 0)
}

export async function getIndustries(query: IndustryListQuery) {
  const where: Prisma.IndustryWhereInput = {
    ...(query.search
      ? { name: { contains: query.search, mode: 'insensitive' } }
      : {}),
    ...(query.status ? { status: statusToDatabase(query.status) } : {}),
  }
  const orderBy: Prisma.IndustryOrderByWithRelationInput[] =
    query.sortBy === 'name'
      ? [{ name: 'asc' }, { id: 'asc' }]
      : [{ displayOrder: 'asc' }, { name: 'asc' }]

  const industries = await prisma.industry.findMany({ where, orderBy })
  return industries.map(toIndustryResponse)
}

export async function getActiveIndustries() {
  const industries = await prisma.industry.findMany({
    where: { status: CatalogStatus.ACTIVE },
    orderBy: [{ displayOrder: 'asc' }, { name: 'asc' }],
  })
  return industries.map(toIndustryResponse)
}

export async function getIndustryStatistics() {
  const [totalIndustries, activeIndustries, inactiveIndustries, industriesWithJobCategories] =
    await Promise.all([
      prisma.industry.count(),
      prisma.industry.count({ where: { status: CatalogStatus.ACTIVE } }),
      prisma.industry.count({ where: { status: CatalogStatus.INACTIVE } }),
      prisma.industry.count({ where: { exampleRoles: { isEmpty: false } } }),
    ])

  return {
    totalIndustries,
    activeIndustries,
    inactiveIndustries,
    industriesWithJobCategories,
  }
}

export async function getIndustryById(id: string) {
  const industry = await prisma.industry.findUnique({ where: { id } })
  if (!industry) {
    throw new HttpError(404, 'INDUSTRY_NOT_FOUND', 'Industry was not found.')
  }
  return toIndustryResponse(industry)
}

export async function createIndustry(input: CreateIndustryInput) {
  try {
    const industry = await prisma.$transaction(
      async (transaction) => {
        await ensureUniqueIndustry(transaction, input.name, input.slug)
        return transaction.industry.create({
          data: {
            ...input,
            imageUrl: input.imageUrl ?? null,
            status: statusToDatabase(input.status),
          },
        })
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    )
    return toIndustryResponse(industry)
  } catch (error) {
    throwWriteError(error)
  }
}

export async function updateIndustry(id: string, input: UpdateIndustryInput) {
  try {
    const industry = await prisma.$transaction(
      async (transaction) => {
        const existing = await transaction.industry.findUnique({ where: { id } })
        if (!existing) {
          throw new HttpError(404, 'INDUSTRY_NOT_FOUND', 'Industry was not found.')
        }

        await ensureUniqueIndustry(transaction, input.name, input.slug, id)
        return transaction.industry.update({
          where: { id },
          data: {
            ...input,
            imageUrl: input.imageUrl ?? null,
            status: statusToDatabase(input.status),
          },
        })
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    )
    return toIndustryResponse(industry)
  } catch (error) {
    throwWriteError(error)
  }
}

export async function updateIndustryStatus(
  id: string,
  input: IndustryStatusUpdateInput,
) {
  try {
    const industry = await prisma.industry.update({
      where: { id },
      data: { status: statusToDatabase(input.status) },
    })
    return toIndustryResponse(industry)
  } catch (error) {
    throwWriteError(error)
  }
}

export async function deleteIndustry(id: string) {
  try {
    return await prisma.$transaction(
      async (transaction) => {
        const industry = await transaction.industry.findUnique({ where: { id } })
        if (!industry) {
          throw new HttpError(404, 'INDUSTRY_NOT_FOUND', 'Industry was not found.')
        }

        if ((await transaction.industry.count()) <= 1) {
          throw new HttpError(
            409,
            'LAST_INDUSTRY',
            'The last industry cannot be deleted. Deactivate it instead.',
          )
        }

        const references = await getIndustryTextReferences(transaction)
        const targetLabels = new Set([
          normalizeIndustryLabel(industry.name),
          normalizeIndustryLabel(industry.slug),
        ])
        const matchedReferences = references.filter((reference) =>
          targetLabels.has(normalizeIndustryLabel(reference.label)),
        )

        const catalog = await transaction.industry.findMany({
          select: { name: true, slug: true },
        })
        const knownLabels = new Set(
          catalog.flatMap((item) => [
            normalizeIndustryLabel(item.name),
            normalizeIndustryLabel(item.slug),
          ]),
        )
        const unmatchedLabels = references.filter(
          (reference) => !knownLabels.has(normalizeIndustryLabel(reference.label)),
        )

        if (unmatchedLabels.length > 0) {
          console.warn(
            'Unmatched industry text labels found during deletion check:',
            [...new Set(unmatchedLabels.map((reference) => reference.label))],
          )
        }

        if (matchedReferences.length > 0) {
          const deactivationHint =
            industry.status === CatalogStatus.ACTIVE
              ? 'Deactivate it instead.'
              : 'It is currently inactive and cannot be permanently deleted while referenced.'
          throw new HttpError(
            409,
            'INDUSTRY_IN_USE',
            `This industry is referenced by existing records and cannot be deleted. ${deactivationHint}`,
            matchedReferences.map(({ source, label, count }) => ({ source, label, count })),
          )
        }

        await transaction.industry.delete({ where: { id } })
        return { id, deleted: true as const }
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    )
  } catch (error) {
    throwWriteError(error)
  }
}
