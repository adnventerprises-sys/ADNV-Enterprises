import { Prisma } from '../generated/prisma/client.js'
import { CatalogStatus } from '../generated/prisma/enums.js'
import { prisma } from '../config/prisma.js'
import { HttpError } from '../utils/http-error.js'
import type { ServiceStatistics, ServiceStatus } from '../types/service.types.js'
import { toServiceResponse } from '../types/service.types.js'
import type {
  CreateServiceInput,
  ServiceListQuery,
  ServiceStatusUpdateInput,
  UpdateServiceInput,
} from '../validators/service.validator.js'

function statusToDatabase(status: ServiceStatus): CatalogStatus {
  return status === 'Active' ? CatalogStatus.ACTIVE : CatalogStatus.INACTIVE
}

function throwServiceWriteError(error: unknown): never {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') {
      throw new HttpError(409, 'DUPLICATE_SERVICE', 'A service with this name or slug already exists.')
    }
    if (error.code === 'P2025') {
      throw new HttpError(404, 'SERVICE_NOT_FOUND', 'Service was not found.')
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

async function ensureUniqueService(
  client: Prisma.TransactionClient,
  name: string,
  slug: string,
  excludedId?: string,
): Promise<void> {
  const duplicate = await client.service.findFirst({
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
    throw new HttpError(409, 'DUPLICATE_SERVICE', 'A service with this name or slug already exists.')
  }
}

function serviceData(input: CreateServiceInput | UpdateServiceInput) {
  return {
    name: input.name,
    slug: input.slug,
    shortDescription: input.shortDescription,
    fullDescription: input.fullDescription || input.shortDescription,
    iconName: input.iconName,
    imageUrl: input.imageUrl ?? null,
    displayOrder: input.displayOrder,
    status: statusToDatabase(input.status),
  }
}

export async function getServices(query: ServiceListQuery) {
  const where: Prisma.ServiceWhereInput = {
    ...(query.search
      ? { name: { contains: query.search, mode: 'insensitive' } }
      : {}),
    ...(query.status ? { status: statusToDatabase(query.status) } : {}),
  }
  const orderBy: Prisma.ServiceOrderByWithRelationInput[] =
    query.sortBy === 'name'
      ? [{ name: 'asc' }, { id: 'asc' }]
      : [{ displayOrder: 'asc' }, { name: 'asc' }]

  const services = await prisma.service.findMany({ where, orderBy })
  return services.map(toServiceResponse)
}

export async function getActiveServices() {
  const services = await prisma.service.findMany({
    where: { status: CatalogStatus.ACTIVE },
    orderBy: [{ displayOrder: 'asc' }, { name: 'asc' }],
  })
  return services.map(toServiceResponse)
}

export async function getServiceStatistics(): Promise<ServiceStatistics> {
  const [totalServices, activeServices, inactiveServices] = await Promise.all([
    prisma.service.count(),
    prisma.service.count({ where: { status: CatalogStatus.ACTIVE } }),
    prisma.service.count({ where: { status: CatalogStatus.INACTIVE } }),
  ])

  return {
    totalServices,
    activeServices,
    inactiveServices,
    displayedServices: activeServices,
  }
}

export async function getServiceById(id: string) {
  const service = await prisma.service.findUnique({ where: { id } })
  if (!service) {
    throw new HttpError(404, 'SERVICE_NOT_FOUND', 'Service was not found.')
  }
  return toServiceResponse(service)
}

export async function createService(input: CreateServiceInput) {
  try {
    const service = await prisma.$transaction(
      async (transaction) => {
        await ensureUniqueService(transaction, input.name, input.slug)
        return transaction.service.create({ data: serviceData(input) })
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    )
    return toServiceResponse(service)
  } catch (error) {
    throwServiceWriteError(error)
  }
}

export async function updateService(id: string, input: UpdateServiceInput) {
  try {
    const service = await prisma.$transaction(
      async (transaction) => {
        const existing = await transaction.service.findUnique({ where: { id } })
        if (!existing) {
          throw new HttpError(404, 'SERVICE_NOT_FOUND', 'Service was not found.')
        }

        await ensureUniqueService(transaction, input.name, input.slug, id)
        return transaction.service.update({
          where: { id },
          data: serviceData(input),
        })
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    )
    return toServiceResponse(service)
  } catch (error) {
    throwServiceWriteError(error)
  }
}

export async function updateServiceStatus(id: string, input: ServiceStatusUpdateInput) {
  try {
    const service = await prisma.service.update({
      where: { id },
      data: { status: statusToDatabase(input.status) },
    })
    return toServiceResponse(service)
  } catch (error) {
    throwServiceWriteError(error)
  }
}

export async function deleteService(id: string) {
  try {
    return await prisma.$transaction(
      async (transaction) => {
        const service = await transaction.service.findUnique({ where: { id } })
        if (!service) {
          throw new HttpError(404, 'SERVICE_NOT_FOUND', 'Service was not found.')
        }

        await transaction.service.delete({ where: { id } })
        return { id, deleted: true as const }
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    )
  } catch (error) {
    throwServiceWriteError(error)
  }
}
