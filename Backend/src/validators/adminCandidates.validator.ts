import { z } from 'zod'

const optionalSearch = z.string().trim().max(200).optional()

export const candidateListQuerySchema = z.object({
  name: optionalSearch,
  email: optionalSearch,
  skills: optionalSearch,
  qualification: optionalSearch,
  industry: optionalSearch,
  experience: z.enum(['Fresher', 'Experienced']).optional(),
  location: optionalSearch,
  status: z
    .enum([
      'Active',
      'Inactive',
      'Pending Verification',
      'Profile Incomplete',
      'Suspended',
    ])
    .optional(),
  sort: z.enum(['newest', 'oldest', 'name']).default('newest'),
})

export const candidateIdSchema = z.object({ id: z.uuid() })

export const candidateStatusSchema = z.object({
  status: z.enum([
    'Active',
    'Inactive',
    'Pending Verification',
    'Profile Incomplete',
    'Suspended',
  ]),
})

export type CandidateListQuery = z.infer<typeof candidateListQuerySchema>
export type CandidateStatusInput = z.infer<typeof candidateStatusSchema>
