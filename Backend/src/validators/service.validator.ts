import { z } from 'zod'
import { catalogImageUrlSchema } from './catalogImage.validator.js'

const serviceStatusSchema = z.enum(['Active', 'Inactive'])

const serviceFields = {
  name: z.string().trim().min(1).max(80),
  slug: z.string().trim().min(1).max(80).transform((slug) => slug.toLowerCase()),
  shortDescription: z.string().trim().min(1).max(250),
  fullDescription: z.string().trim().max(600).optional().default(''),
  iconName: z.enum(['Users', 'UserCheck', 'Wallet', 'Building2', 'GraduationCap', 'Factory']),
  imageUrl: catalogImageUrlSchema,
  displayOrder: z.coerce.number().int().min(1),
}

export const createServiceSchema = z
  .object({
    ...serviceFields,
    status: serviceStatusSchema.default('Active'),
  })
  .strict()

export const updateServiceSchema = z
  .object({
    ...serviceFields,
    status: serviceStatusSchema,
  })
  .strict()

export const serviceIdSchema = z.object({ id: z.string().uuid() }).strict()

export const serviceStatusUpdateSchema = z
  .object({ status: serviceStatusSchema })
  .strict()

export const serviceListQuerySchema = z
  .object({
    search: z.preprocess(
      (value) => (typeof value === 'string' && value.trim() === '' ? undefined : value),
      z.string().trim().optional(),
    ),
    status: z.preprocess(
      (value) => (value === '' ? undefined : value),
      serviceStatusSchema.optional(),
    ),
    sortBy: z.preprocess(
      (value) => (value === '' ? undefined : value),
      z.enum(['name', 'displayOrder']).default('displayOrder'),
    ),
  })
  .strict()

export type CreateServiceInput = z.infer<typeof createServiceSchema>
export type UpdateServiceInput = z.infer<typeof updateServiceSchema>
export type ServiceIdParams = z.infer<typeof serviceIdSchema>
export type ServiceStatusUpdateInput = z.infer<typeof serviceStatusUpdateSchema>
export type ServiceListQuery = z.infer<typeof serviceListQuerySchema>
