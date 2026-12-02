import nodemailer from 'nodemailer'
import { env } from '../config/env.js'

export type EmailDeliveryStatus = 'sent' | 'not_configured' | 'failed'
export type EmailRecipientType = 'admin' | 'candidate' | 'employer' | 'submitter'

const transporter =
  env.SMTP_HOST && env.SMTP_PORT && env.SMTP_USER && env.SMTP_PASSWORD
    ? nodemailer.createTransport({
        host: env.SMTP_HOST,
        port: env.SMTP_PORT,
        secure: env.SMTP_SECURE,
        requireTLS: !env.SMTP_SECURE,
        auth: {
          user: env.SMTP_USER,
          pass: env.SMTP_PASSWORD,
        },
        connectionTimeout: 10_000,
        greetingTimeout: 10_000,
        socketTimeout: 15_000,
      })
    : undefined

function isTransientSmtpError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false
  const smtpError = error as { code?: unknown; responseCode?: unknown }
  if (typeof smtpError.responseCode === 'number') {
    return smtpError.responseCode >= 400 && smtpError.responseCode < 500
  }
  return (
    typeof smtpError.code === 'string' &&
    ['ECONNECTION', 'ETIMEDOUT', 'ESOCKET', 'EAI_AGAIN'].includes(smtpError.code)
  )
}

export async function sendSmtpEmail(details: {
  context: 'Job application' | 'Hiring requirement'
  referenceId: string
  recipientType: EmailRecipientType
  to: string
  subject: string
  text: string
  attachments?: Array<{ filename: string; content: Buffer }>
}): Promise<EmailDeliveryStatus> {
  if (!transporter || !env.EMAIL_FROM) return 'not_configured'

  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      await transporter.sendMail({
        from: { name: 'ADNV Enterprises', address: env.EMAIL_FROM },
        to: details.to,
        subject: details.subject,
        text: details.text,
        ...(details.attachments ? { attachments: details.attachments } : {}),
      })
      return 'sent'
    } catch (error) {
      if (attempt < 2 && isTransientSmtpError(error)) {
        await new Promise((resolve) => setTimeout(resolve, 500 * (attempt + 1)))
        continue
      }
      console.error(`${details.context} email delivery failed.`, {
        referenceId: details.referenceId,
        recipientType: details.recipientType,
        error: error instanceof Error ? error.message : 'Unknown SMTP error',
      })
      return 'failed'
    }
  }
  return 'failed'
}
