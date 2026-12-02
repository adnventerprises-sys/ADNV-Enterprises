import { z } from 'zod'

export const candidateRegistrationSchema = z
  .object({
    fullName: z.string().trim().min(1).max(200),
    qualification: z.string().trim().min(1).max(200),
    experienceType: z.enum(['FRESHER', 'EXPERIENCED']),
    email: z.string().trim().email().max(320).transform((email) => email.toLowerCase()),
    mobile: z.string().trim().regex(/^[6-9]\d{9}$/),
    password: z
      .string()
      .min(8)
      .refine(
        (password) => Buffer.byteLength(password, 'utf8') <= 72,
        'Password must be at most 72 bytes.',
      ),
    currentLocation: z.string().trim().min(1).max(200),
    termsAccepted: z.literal(true),
  })
  .strict()

export type CandidateRegistrationInput = z.infer<typeof candidateRegistrationSchema>
