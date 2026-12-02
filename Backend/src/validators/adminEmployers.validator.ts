import { z } from 'zod'

export const employerIdSchema = z.object({ id: z.uuid() }).strict()

export const employerStatusUpdateSchema = z
  .object({
    status: z.enum([
      'Active',
      'Pending Verification',
      'Inactive',
      'Suspended',
      'Rejected',
    ]),
  })
  .strict()

export type EmployerStatusUpdateInput = z.infer<typeof employerStatusUpdateSchema>
