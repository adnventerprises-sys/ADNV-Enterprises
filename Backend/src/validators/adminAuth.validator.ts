import { z } from 'zod'

export const adminLoginSchema = z
  .object({
    email: z.string().trim().email().max(320),
    password: z.string().min(8),
  })
  .strict()

export type AdminLoginInput = z.infer<typeof adminLoginSchema>