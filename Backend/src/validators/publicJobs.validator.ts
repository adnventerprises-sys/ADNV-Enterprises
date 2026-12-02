import { z } from 'zod'

const pageNumber = z.coerce.number().int().min(1)

export const publicJobListQuerySchema = z.object({
  keyword: z.string().trim().max(120).optional(),
  location: z.string().trim().max(120).optional(),
  industry: z.string().trim().max(160).optional(),
  employmentType: z.enum([
    'Full-time',
    'Part-time',
    'Contract',
    'Apprenticeship',
    'Internship',
    'Temporary',
  ]).optional(),
  experience: z.string().trim().max(80).optional(),
  qualification: z.string().trim().max(120).optional(),
  sortBy: z.enum(['latest', 'featured', 'title-asc', 'salary-asc', 'salary-desc']).default('latest'),
  page: pageNumber.default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(6),
})

export type PublicJobListQuery = z.infer<typeof publicJobListQuerySchema>

export const publicJobIdSchema = z.object({
  id: z.string().uuid(),
})

const optionalText = (max: number) =>
  z.string().trim().max(max).nullable().optional()

export const publicApplicationSchema = z.object({
  applicantName: z.string().trim().min(1).max(200),
  applicantEmail: z.string().trim().email().max(320),
  applicantMobile: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number.'),
  currentLocation: z.string().trim().min(1).max(200),
  dateOfBirth: z.string().date().nullable().optional(),
  gender: z.enum(['Male', 'Female', 'Other', 'Prefer not to say']).nullable().optional(),
  qualification: z.string().trim().min(1).max(200),
  specialization: optionalText(200),
  institution: optionalText(255),
  graduationYear: z.number().int().min(1950).max(2100).nullable().optional(),
  experienceLevel: z.string().trim().min(1).max(80),
  totalExperience: optionalText(80),
  previousEmployer: optionalText(255),
  previousRole: optionalText(200),
  skills: z.array(z.string().trim().min(1).max(80)).min(1).max(50),
  coverLetter: optionalText(10000),
  resume: z.object({
    fileName: z.string().trim().min(1).max(255),
    contentType: z.string().trim().max(127),
    dataBase64: z.string().min(1).max(7_000_000),
  }).strict(),
  consentAccepted: z.literal(true),
}).strict()

