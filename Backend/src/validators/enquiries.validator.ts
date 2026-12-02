import { z } from 'zod'
import { EnquiryStatus, EnquiryType } from '../generated/prisma/enums.js'

export const createPublicEnquirySchema = z
  .object({
    fullName: z.string().trim().min(1).max(200),
    email: z.string().trim().email().max(320).transform((email) => email.toLowerCase()),
    mobile: z.string().trim().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number.'),
    enquiryType: z.nativeEnum(EnquiryType),
    subject: z.string().trim().min(1).max(200),
    message: z.string().trim().min(10).max(10000),
    consentAccepted: z.literal(true),
  })
  .strict()

const optionalSearch = z.string().trim().max(320).optional()

export const adminEnquiryListQuerySchema = z
  .object({
    name: optionalSearch,
    email: optionalSearch,
    subject: optionalSearch,
    enquiryType: z.nativeEnum(EnquiryType).optional(),
    status: z.nativeEnum(EnquiryStatus).optional(),
    date: z.iso.date().optional(),
    sort: z.enum(['newest', 'oldest']).default('newest'),
  })
  .strict()

export const enquiryIdSchema = z.object({ id: z.uuid() }).strict()

export const updateEnquirySchema = z
  .object({
    status: z.nativeEnum(EnquiryStatus).optional(),
    internalNotes: z.string().trim().max(10000).nullable().optional(),
    responseNotes: z.string().trim().max(10000).nullable().optional(),
  })
  .strict()
  .refine((input) => Object.keys(input).length > 0, {
    message: 'Provide a status or notes update.',
  })

export type CreatePublicEnquiryInput = z.infer<typeof createPublicEnquirySchema>
export type AdminEnquiryListQuery = z.infer<typeof adminEnquiryListQuerySchema>
export type UpdateEnquiryInput = z.infer<typeof updateEnquirySchema>
