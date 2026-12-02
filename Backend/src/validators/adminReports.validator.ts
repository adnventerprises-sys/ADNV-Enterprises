import { z } from 'zod'

export const adminReportQuerySchema = z
  .object({
    dateFrom: z.iso.date(),
    dateTo: z.iso.date(),
    industry: z.string().trim().min(1).max(160).optional(),
    location: z.string().trim().min(1).max(200).optional(),
  })
  .refine((query) => query.dateFrom <= query.dateTo, {
    path: ['dateTo'],
    message: 'dateTo must be on or after dateFrom.',
  })

export type AdminReportQuery = z.infer<typeof adminReportQuerySchema>
