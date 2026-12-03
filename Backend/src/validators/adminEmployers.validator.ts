import { z } from 'zod'

const employerStatusSchema = z.enum([
  'Active',
  'Pending Verification',
  'Inactive',
  'Suspended',
  'Rejected',
])

const optionalNullableText = (max: number) =>
  z.preprocess(
    (value) => (typeof value === 'string' && value.trim() === '' ? null : value),
    z.string().trim().max(max).nullable().optional(),
  )

const optionalNullableUrl = z.preprocess(
  (value) => (typeof value === 'string' && value.trim() === '' ? null : value),
  z.string().trim().url().max(2048).nullable().optional(),
)

export const employerIdSchema = z.object({ id: z.uuid() }).strict()

export const employerStatusUpdateSchema = z
  .object({
    status: employerStatusSchema,
  })
  .strict()

export const createAdminEmployerSchema = z
  .object({
    companyName: z.string().trim().min(1).max(255),
    companyLocation: z.string().trim().min(1).max(255),
    contactPerson: z.string().trim().min(1).max(200),
    officialEmail: z
      .string()
      .trim()
      .email()
      .max(320)
      .transform((email) => email.toLowerCase()),
    mobile: z.string().trim().regex(/^[6-9]\d{9}$/),
    industry: optionalNullableText(160),
    companyType: optionalNullableText(100),
    companyWebsite: optionalNullableUrl,
    designation: optionalNullableText(160),
    aboutCompany: optionalNullableText(5000),
    status: employerStatusSchema.default('Active'),
  })
  .strict()

export type EmployerStatusUpdateInput = z.infer<typeof employerStatusUpdateSchema>
export type CreateAdminEmployerInput = z.infer<typeof createAdminEmployerSchema>
