import { z } from 'zod'
import { EmploymentType } from '../generated/prisma/enums.js'

export const createPublicHiringRequestSchema = z
  .object({
    companyName: z.string().trim().min(1).max(255),
    contactPerson: z.string().trim().min(1).max(200),
    officialEmail: z
      .string()
      .trim()
      .email()
      .max(320)
      .transform((email) => email.toLowerCase()),
    mobile: z
      .string()
      .trim()
      .regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number.'),
    companyLocation: z.string().trim().min(1).max(255),
    companyWebsite: z
      .string()
      .trim()
      .max(2048)
      .url()
      .refine((website) => {
        try {
          return ['http:', 'https:'].includes(new URL(website).protocol)
        } catch {
          return false
        }
      }, { message: 'Company website must use HTTP or HTTPS.' })
      .nullable()
      .optional(),
    jobTitle: z.string().trim().min(1).max(200),
    industry: z.string().trim().min(1).max(160),
    openings: z.number().int().min(1).max(10000),
    employmentType: z.nativeEnum(EmploymentType),
    qualification: z.string().trim().min(1).max(200),
    experience: z.string().trim().min(1).max(80),
    salaryRange: z.string().trim().max(200).nullable().optional(),
    jobLocation: z.string().trim().min(1).max(200),
    jobDescription: z.string().trim().min(1).max(20000),
    requiredSkills: z.string().trim().max(10000).nullable().optional(),
    additionalMessage: z.string().trim().max(10000).nullable().optional(),
    consentAccepted: z.literal(true),
  })
  .strict()

export type CreatePublicHiringRequestInput = z.infer<
  typeof createPublicHiringRequestSchema
>
