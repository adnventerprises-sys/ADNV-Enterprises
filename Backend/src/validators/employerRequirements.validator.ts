import { z } from 'zod'
import {
  EmploymentType,
  RequirementPriority,
  RequirementStatus,
  SalaryType,
  WorkMode,
} from '../generated/prisma/enums.js'

const optionalText = (max: number) =>
  z.string().trim().max(max).nullable().optional()

export const createEmployerRequirementSchema = z
  .object({
    jobTitle: z.string().trim().min(1).max(200),
    industry: z.string().trim().min(1).max(160),
    department: optionalText(160),
    openings: z.number().int().min(1).max(10000),
    employmentType: z.nativeEnum(EmploymentType),
    jobLocation: z.string().trim().min(1).max(200),
    workMode: z.nativeEnum(WorkMode),
    minQualification: z.string().trim().min(1).max(200),
    preferredQualification: optionalText(200),
    experienceLevel: z.string().trim().min(1).max(80),
    minExperience: z.number().min(0).max(99.99).nullable().optional(),
    maxExperience: z.number().min(0).max(99.99).nullable().optional(),
    requiredSkills: z.string().trim().min(1).max(10000),
    preferredSkills: optionalText(10000),
    responsibilities: z.string().trim().min(1).max(20000),
    minSalary: z.number().min(0).max(9999999999.99).nullable().optional(),
    maxSalary: z.number().min(0).max(9999999999.99).nullable().optional(),
    salaryType: z.nativeEnum(SalaryType),
    benefits: optionalText(10000),
    expectedJoiningDate: z.iso.date().nullable().optional(),
    priority: z.nativeEnum(RequirementPriority),
    requirementDescription: optionalText(20000),
    additionalMessage: optionalText(10000),
    consentAccepted: z.literal(true),
  })
  .strict()
  .refine(
    (input) =>
      input.minExperience == null ||
      input.maxExperience == null ||
      input.minExperience <= input.maxExperience,
    { path: ['minExperience'], message: 'Minimum experience cannot exceed maximum experience.' },
  )
  .refine(
    (input) =>
      input.minSalary == null ||
      input.maxSalary == null ||
      input.minSalary <= input.maxSalary,
    { path: ['minSalary'], message: 'Minimum salary cannot exceed maximum salary.' },
  )

export const requirementStatusUpdateSchema = z
  .object({ status: z.nativeEnum(RequirementStatus) })
  .strict()

export const requirementListQuerySchema = z
  .object({
    company: z.string().trim().max(255).optional(),
    job: z.string().trim().max(200).optional(),
    industry: z.string().trim().max(160).optional(),
    employmentType: z.nativeEnum(EmploymentType).optional(),
    priority: z.nativeEnum(RequirementPriority).optional(),
    status: z.nativeEnum(RequirementStatus).optional(),
    location: z.string().trim().max(200).optional(),
    sort: z.enum(['newest', 'oldest']).default('newest'),
  })
  .strict()

export const requirementIdSchema = z
  .object({
    id: z.union([
      z.uuid(),
      z.string().regex(
        /^public_[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
      ),
    ]),
  })
  .strict()

export type CreateEmployerRequirementInput = z.infer<
  typeof createEmployerRequirementSchema
>
export type RequirementListQuery = z.infer<typeof requirementListQuerySchema>
