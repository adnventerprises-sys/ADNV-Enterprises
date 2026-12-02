import { z } from 'zod'

export const employerRegistrationSchema = z
  .object({
    companyName: z.string().trim().min(1).max(255),
    contactPerson: z.string().trim().min(1).max(200),
    email: z.string().trim().email().max(320).transform((email) => email.toLowerCase()),
    mobile: z.string().trim().regex(/^[6-9]\d{9}$/),
    password: z
      .string()
      .min(8)
      .refine(
        (password) => Buffer.byteLength(password, 'utf8') <= 72,
        'Password must be at most 72 bytes.',
      ),
    location: z.string().trim().min(1).max(255),
    termsAccepted: z.literal(true),
  })
  .strict()

export type EmployerRegistrationInput = z.infer<typeof employerRegistrationSchema>
