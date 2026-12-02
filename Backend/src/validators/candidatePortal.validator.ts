import { z } from 'zod'

const nullableText = (max: number) =>
  z.string().trim().max(max).nullable().optional()

const educationSchema = z.object({
  qualification: z.string().trim().min(1).max(200),
  specialization: nullableText(200),
  institution: nullableText(255),
  university: nullableText(255),
  graduationYear: nullableText(32),
  score: nullableText(64),
})

const experienceSchema = z.object({
  companyName: z.string().trim().min(1).max(255),
  jobTitle: z.string().trim().min(1).max(200),
  employmentType: z.string().trim().min(1).max(80),
  startDate: nullableText(64),
  endDate: nullableText(64),
  responsibilities: nullableText(10000),
})

export const candidateProfileUpdateSchema = z
  .object({
    fullName: z.string().trim().min(1).max(200),
    mobile: z.string().trim().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number.'),
    dateOfBirth: z.iso.date().nullable(),
    gender: z.enum(['MALE', 'FEMALE', 'OTHER', 'PREFER_NOT_TO_SAY']).nullable(),
    currentLocation: z.string().trim().min(1).max(200),
    preferredLocation: nullableText(200),
    careerObjective: nullableText(10000),
    experienceType: z.enum(['FRESHER', 'EXPERIENCED']),
    skills: z.array(z.string().trim().min(1).max(100)).max(50),
    educations: z.array(educationSchema).max(20),
    experiences: z.array(experienceSchema).max(20),
    resume: z
      .object({
        fileName: z.string().min(1).max(255),
        contentType: z.string().max(127),
        dataBase64: z.string().min(1).max(9_000_000),
      })
      .optional(),
    removeResume: z.boolean().default(false),
  })
  .strict()
  .refine((input) => !(input.resume && input.removeResume), {
    message: 'A resume cannot be uploaded and removed in the same request.',
  })

export const candidateSettingsUpdateSchema = z
  .object({
    emailNotifications: z.boolean(),
    smsNotifications: z.boolean(),
    phoneContact: z.boolean(),
    interviewUpdates: z.boolean(),
    applicationStatusUpdates: z.boolean(),
    preferredIndustries: z.array(z.string().trim().min(1).max(160)).max(30),
    preferredLocations: z.array(z.string().trim().min(1).max(200)).max(30),
    employmentTypes: z.array(z.string().trim().min(1).max(80)).max(20),
    experienceLevels: z.array(z.string().trim().min(1).max(80)).max(20),
    jobAlertsEnabled: z.boolean(),
    profileVisible: z.boolean(),
    allowEmployerView: z.boolean(),
  })
  .strict()

export const candidateApplicationListQuerySchema = z
  .object({
    sort: z.enum(['newest', 'oldest']).default('newest'),
  })
  .strict()

export type CandidateProfileUpdateInput = z.infer<typeof candidateProfileUpdateSchema>
export type CandidateSettingsUpdateInput = z.infer<typeof candidateSettingsUpdateSchema>
