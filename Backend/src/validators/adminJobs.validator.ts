import { z } from 'zod'

const nullableText = (max: number) =>
  z.string().trim().max(max).nullable()

const jobStatusSchema = z.enum([
  'DRAFT',
  'PENDING_REVIEW',
  'ACTIVE',
  'PAUSED',
  'CLOSED',
  'REJECTED',
])

export const jobFieldsSchema = z
  .object({
    employerProfileId: z.uuid(),
    title: z.string().trim().min(1).max(200),
    jobCategory: z.string().trim().min(1).max(160),
    industry: z.string().trim().min(1).max(160),
    department: nullableText(160),
    openings: z.number().int().min(1),
    description: z.string().trim().min(1).max(20000),
    responsibilities: z.string().trim().min(1).max(20000),
    requiredSkills: z.string().trim().min(1).max(5000),
    minQualification: z.string().trim().min(1).max(200),
    preferredQualification: nullableText(200),
    experienceLevel: z.string().trim().min(1).max(80),
    minExperience: z.number().min(0).nullable(),
    maxExperience: z.number().min(0).nullable(),
    genderPreference: z.string().trim().min(1).max(80),
    ageRequirement: nullableText(200),
    employmentType: z.enum([
      'FULL_TIME',
      'PART_TIME',
      'CONTRACT',
      'APPRENTICESHIP',
      'TEMPORARY',
    ]),
    workMode: z.enum(['ON_SITE', 'HYBRID', 'REMOTE']),
    workLocation: z.string().trim().min(1).max(200),
    state: z.string().trim().min(1).max(120),
    city: z.string().trim().min(1).max(120),
    locality: nullableText(160),
    salaryType: z.enum(['MONTHLY', 'ANNUAL', 'NEGOTIABLE']),
    minSalary: z.number().min(0).nullable(),
    maxSalary: z.number().min(0).nullable(),
    showSalary: z.boolean(),
    benefits: nullableText(10000),
    workingDays: nullableText(160),
    workingHours: nullableText(160),
    applicationDeadline: z.iso.date(),
    applicationEmail: z.email().nullable(),
    contactPerson: z.string().trim().min(1).max(200),
    contactMobile: z.string().trim().regex(/^[6-9]\d{9}$/),
    instructions: nullableText(10000),
  })
  .strict()

function validateJobFields(
  job: Omit<z.infer<typeof jobFieldsSchema>, 'employerProfileId'>,
  context: z.RefinementCtx,
): void {
  if (
    job.minExperience !== null &&
    job.maxExperience !== null &&
    job.minExperience > job.maxExperience
  ) {
    context.addIssue({
      code: 'custom',
      path: ['minExperience'],
      message: 'Minimum experience cannot exceed maximum experience.',
    })
  }

  if (
    job.minSalary !== null &&
    job.maxSalary !== null &&
    job.minSalary > job.maxSalary
  ) {
    context.addIssue({
      code: 'custom',
      path: ['minSalary'],
      message: 'Minimum salary cannot exceed maximum salary.',
    })
  }

  if (job.applicationDeadline < new Date().toISOString().slice(0, 10)) {
    context.addIssue({
      code: 'custom',
      path: ['applicationDeadline'],
      message: 'Application deadline must be today or later.',
    })
  }
}

export const createJobSchema = jobFieldsSchema
  .extend({ status: z.enum(['DRAFT', 'PENDING_REVIEW']) })
  .strict()
  .superRefine(validateJobFields)

export const updateJobSchema = jobFieldsSchema.superRefine(validateJobFields)

const employerJobFieldsSchema = jobFieldsSchema.omit({ employerProfileId: true })

export const createEmployerJobSchema = employerJobFieldsSchema
  .extend({ status: z.enum(['DRAFT', 'PENDING_REVIEW']) })
  .strict()
  .superRefine(validateJobFields)

export type CreateEmployerJobInput = z.infer<typeof createEmployerJobSchema>

export const jobIdSchema = z.object({ id: z.uuid() }).strict()

export const jobStatusUpdateSchema = z
  .object({ status: jobStatusSchema })
  .strict()

const optionalQueryText = z.preprocess(
  (value) => (typeof value === 'string' && value.trim() === '' ? undefined : value),
  z.string().trim().optional(),
)

export const employerOptionQuerySchema = z
  .object({
    search: optionalQueryText,
  })
  .strict()

export type EmployerOptionQuery = z.infer<typeof employerOptionQuerySchema>

export const jobListQuerySchema = z
  .object({
    title: optionalQueryText,
    keyword: optionalQueryText,
    industry: optionalQueryText,
    status: z.preprocess(
      (value) => (value === '' ? undefined : value),
      jobStatusSchema.optional(),
    ),
    employmentType: z.preprocess(
      (value) => (value === '' ? undefined : value),
      z
        .enum([
          'FULL_TIME',
          'PART_TIME',
          'CONTRACT',
          'APPRENTICESHIP',
          'TEMPORARY',
        ])
        .optional(),
    ),
    location: optionalQueryText,
    postedDate: z.preprocess(
      (value) => (value === '' ? undefined : value),
      z.iso.date().optional(),
    ),
    sortBy: z.preprocess(
      (value) => (value === '' ? undefined : value),
      z.enum(['newest', 'oldest', 'title']).default('newest'),
    ),
  })
  .strict()

export type CreateJobInput = z.infer<typeof createJobSchema>
export type UpdateJobInput = z.infer<typeof updateJobSchema>
export type JobStatusUpdateInput = z.infer<typeof jobStatusUpdateSchema>
export type JobListQuery = z.infer<typeof jobListQuerySchema>