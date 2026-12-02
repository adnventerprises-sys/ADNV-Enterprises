import { z } from 'zod'

export const candidateLoginSchema = z
  .object({
    email: z.string().trim().email().max(320),
    password: z.string().min(8),
  })
  .strict()

export type CandidateLoginInput = z.infer<typeof candidateLoginSchema>
