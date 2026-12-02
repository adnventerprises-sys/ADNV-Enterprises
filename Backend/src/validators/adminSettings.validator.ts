import { z } from 'zod'

const emptyOrIndianMobile = z.union([
  z.literal(''),
  z.string().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number.'),
])

export const adminProfileUpdateSchema = z
  .object({
    fullName: z.string().trim().min(2).max(200),
    mobile: emptyOrIndianMobile,
    designation: z.string().trim().max(160),
    department: z.string().trim().max(160),
  })
  .strict()

export const adminSettingsUpdateSchema = z
  .object({
    notifications: z
      .object({
        newCandidateRegistrations: z.boolean(),
        newEmployerRegistrations: z.boolean(),
        newJobSubmissions: z.boolean(),
        newApplications: z.boolean(),
        newHiringRequirements: z.boolean(),
        newContactEnquiries: z.boolean(),
        interviewUpdates: z.boolean(),
        systemNotifications: z.boolean(),
        websiteUpdates: z.boolean(),
        emailChannel: z.boolean(),
        smsChannel: z.boolean(),
        inAppChannel: z.boolean(),
      })
      .strict(),
    preferences: z
      .object({
        theme: z.enum(['Light', 'Dark', 'System']),
        defaultPage: z.enum(['Dashboard', 'Jobs', 'Applications', 'Candidates']),
        tableRows: z.union([z.literal(10), z.literal(25), z.literal(50)]),
        sidebarMode: z.enum(['Expanded', 'Collapsed']),
        language: z.literal('English'),
      })
      .strict(),
  })
  .strict()

export const changeAdminPasswordSchema = z
  .object({
    currentPassword: z.string().min(1).max(128),
    newPassword: z
      .string()
      .min(8)
      .max(128)
      .refine((password) => Buffer.byteLength(password, 'utf8') <= 72, {
        message: 'New password must be no more than 72 UTF-8 bytes.',
      }),
  })
  .strict()
  .refine((input) => input.currentPassword !== input.newPassword, {
    path: ['newPassword'],
    message: 'New password must be different from the current password.',
  })

export type AdminProfileUpdateInput = z.infer<typeof adminProfileUpdateSchema>
export type AdminSettingsUpdateInput = z.infer<typeof adminSettingsUpdateSchema>
export type ChangeAdminPasswordInput = z.infer<typeof changeAdminPasswordSchema>
