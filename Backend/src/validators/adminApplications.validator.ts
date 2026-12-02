import { z } from 'zod'
import { ApplicationStatus } from '../generated/prisma/enums.js'

const optionalSearch = z.string().trim().max(200).optional()

export const applicationListQuerySchema = z
  .object({
    candidate: optionalSearch,
    job: optionalSearch,
    company: optionalSearch,
    industry: optionalSearch,
    status: z.nativeEnum(ApplicationStatus).optional(),
    experience: optionalSearch,
    location: optionalSearch,
    dateFrom: z.iso.date().optional(),
    dateTo: z.iso.date().optional(),
    sort: z.enum(['newest', 'oldest']).default('newest'),
  })
  .refine(
    (query) =>
      !query.dateFrom ||
      !query.dateTo ||
      query.dateFrom <= query.dateTo,
    { path: ['dateTo'], message: 'dateTo must be on or after dateFrom.' },
  )

export const applicationIdSchema = z.object({ id: z.uuid() })

export const applicationStatusSchema = z.object({
  status: z.nativeEnum(ApplicationStatus),
})

export type ApplicationListQuery = z.infer<typeof applicationListQuerySchema>
export type ApplicationStatusInput = z.infer<typeof applicationStatusSchema>
