import { z } from 'zod'
import { catalogImageUrlSchema } from './catalogImage.validator.js'

const industryStatusSchema = z.enum(['Active', 'Inactive'])

const industryFields = {
  name: z.string().trim().min(1).max(80),
  slug: z.string().trim().min(1).max(80).transform((slug) => slug.toLowerCase()),
  description: z.string().trim().min(1).max(300),
  iconName: z.enum(['Factory', 'FlaskConical', 'Pill', 'Headphones', 'Briefcase', 'Building2']),
  imageUrl: catalogImageUrlSchema,
  exampleRoles: z
    .array(z.string().trim().min(1))
    .default([])
    .superRefine((roles, context) => {
      if (roles.join(', ').length > 250) {
        context.addIssue({
          code: 'custom',
          message: 'Example roles must not exceed 250 characters when combined.',
        })
      }
    }),
  displayOrder: z.coerce.number().int().min(1),
}

export const createIndustrySchema = z
  .object({
    ...industryFields,
    status: industryStatusSchema.default('Active'),
  })
  .strict()

export const updateIndustrySchema = z
  .object({
    ...industryFields,
    status: industryStatusSchema,
  })
  .strict()

export const industryIdSchema = z.object({ id: z.string().uuid() }).strict()

export const industryStatusUpdateSchema = z
  .object({ status: industryStatusSchema })
  .strict()

export const industryListQuerySchema = z
  .object({
    search: z.preprocess(
      (value) => (typeof value === 'string' && value.trim() === '' ? undefined : value),
      z.string().trim().optional(),
    ),
    status: z.preprocess(
      (value) => (value === '' ? undefined : value),
      industryStatusSchema.optional(),
    ),
    sortBy: z.preprocess(
      (value) => (value === '' ? undefined : value),
      z.enum(['name', 'displayOrder']).default('displayOrder'),
    ),
  })
  .strict()

export type CreateIndustryInput = z.infer<typeof createIndustrySchema>
export type UpdateIndustryInput = z.infer<typeof updateIndustrySchema>
export type IndustryIdParams = z.infer<typeof industryIdSchema>
export type IndustryStatusUpdateInput = z.infer<typeof industryStatusUpdateSchema>
export type IndustryListQuery = z.infer<typeof industryListQuerySchema>
