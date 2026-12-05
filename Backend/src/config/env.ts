import 'dotenv/config'
import { z } from 'zod'

const optionalValue = <T extends z.ZodTypeAny>(schema: T) =>
  z.preprocess(
    (value) => (value === '' ? undefined : value),
    schema.optional(),
  )

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']),
  PORT: z.coerce.number().int().positive().default(3000),
  CORS_ORIGIN: z.string().url().default('http://localhost:5173'),
  TRUST_PROXY_HOPS: z.coerce.number().int().min(0).max(5).default(0),
  JWT_SECRET: z.string().min(32),
  DATABASE_CA_CERT_BASE64: optionalValue(z.string().min(1)),
  RESUME_STORAGE_PATH: z.string().min(1).default('./storage/resumes'),
  SMTP_HOST: optionalValue(z.string().min(1)),
  SMTP_PORT: optionalValue(z.coerce.number().int().positive()),
  SMTP_SECURE: z.preprocess(
    (value) => (value === '' || value === undefined ? 'false' : value),
    z.enum(['true', 'false']).transform((value) => value === 'true'),
  ),
  SMTP_USER: optionalValue(z.string().min(1)),
  SMTP_PASSWORD: optionalValue(z.string().min(1)),
  EMAIL_FROM: optionalValue(z.string().email()),
  EMAIL_LOGO_URL: z
    .string()
    .url()
    .default('https://adnv-backend.vercel.app/brand/adnv-logo.jpg'),
  ADMIN_APPLICATION_NOTIFICATION_EMAIL: z
    .string()
    .email()
    .default('adnventerprises@gmail.com'),
  ADMIN_HIRING_NOTIFICATION_EMAIL: z
    .string()
    .email()
    .default('adnventerprises@gmail.com'),
}).superRefine((config, context) => {
  if (config.NODE_ENV === 'production') {
    if (!process.env.CORS_ORIGIN || !config.CORS_ORIGIN.startsWith('https://')) {
      context.addIssue({
        code: 'custom',
        path: ['CORS_ORIGIN'],
        message: 'Set CORS_ORIGIN to the production HTTPS frontend origin.',
      })
    }
    if (!process.env.RESUME_STORAGE_PATH) {
      context.addIssue({
        code: 'custom',
        path: ['RESUME_STORAGE_PATH'],
        message: 'Set RESUME_STORAGE_PATH to private persistent storage in production.',
      })
    }
    if (
      !config.EMAIL_LOGO_URL.startsWith('https://') ||
      /^https?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/i.test(config.EMAIL_LOGO_URL)
    ) {
      context.addIssue({
        code: 'custom',
        path: ['EMAIL_LOGO_URL'],
        message: 'Set EMAIL_LOGO_URL to a public HTTPS URL (never localhost) in production.',
      })
    }
  }

  const mailSettings = [
    config.SMTP_HOST,
    config.SMTP_PORT,
    config.SMTP_USER,
    config.SMTP_PASSWORD,
    config.EMAIL_FROM,
  ]
  const configuredCount = mailSettings.filter((value) => value !== undefined).length
  if (configuredCount > 0 && configuredCount < mailSettings.length) {
    context.addIssue({
      code: 'custom',
      message: 'Configure SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, and EMAIL_FROM together.',
    })
  }
})

const result = envSchema.safeParse(process.env)

if (!result.success) {
  const invalidVariables = result.error.issues
    .map((issue) => issue.path.join('.'))
    .join(', ')
  throw new Error(`Invalid backend environment variables: ${invalidVariables}`)
}

export const env = result.data
