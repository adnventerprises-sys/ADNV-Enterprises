import nodemailer from 'nodemailer'
import { ADNV_LOGO_JPEG_BUFFER } from '../assets/adnvLogo.js'
import { env } from '../config/env.js'
import { ADNV_LOGO_CID, ADNV_LOGO_CID_SRC } from './emailBrandLayout.service.js'

export type EmailDeliveryStatus = 'sent' | 'not_configured' | 'failed'
export type EmailRecipientType = 'admin' | 'candidate' | 'employer' | 'submitter'
export type EmailContext =
  | 'Candidate registration'
  | 'Job application'
  | 'Application status update'
  | 'Hiring requirement'
  | 'Interview invitation'
  | 'Interview reminder'
  | 'Selection and offer'
  | 'Password reset'
  | 'Account verification'
  | 'Recruitment communication'

export const ADNV_SENDER_NAME = 'ADNV Enterprises'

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

function sanitizeSmtpErrorMessage(error: unknown): string {
  const raw = error instanceof Error ? error.message : 'Unknown SMTP error'
  return raw
    .replace(/smtps?:\/\/[^\s"'`]+/gi, '[redacted SMTP URL]')
    .replace(/\b(password|pass|pwd|auth|token|secret)\s*([=:])\s*([^\s,;]+)/gi, '$1$2[redacted]')
}

export function getConfiguredSenderIdentity(): {
  name: string
  address: string
} | null {
  if (!env.EMAIL_FROM) return null
  return { name: ADNV_SENDER_NAME, address: env.EMAIL_FROM }
}

export async function verifySmtpConnection(): Promise<{
  configured: boolean
  connected: boolean
  error?: string
}> {
  if (!transporter || !env.EMAIL_FROM) {
    return { configured: false, connected: false }
  }
  try {
    await transporter.verify()
    return { configured: true, connected: true }
  } catch (error) {
    return {
      configured: true,
      connected: false,
      error: sanitizeSmtpErrorMessage(error),
    }
  }
}

export async function sendSmtpEmail(details: {
  context: EmailContext
  referenceId: string
  recipientType: EmailRecipientType
  to: string
  subject: string
  text: string
  html?: string
  attachments?: Array<{ filename: string; content: Buffer }>
}): Promise<EmailDeliveryStatus> {
  const sender = getConfiguredSenderIdentity()
  if (!transporter || !sender) return 'not_configured'

  const inlineLogoAttachment = details.html?.includes(ADNV_LOGO_CID_SRC)
    ? [
        {
          filename: 'adnv-logo.jpg',
          content: ADNV_LOGO_JPEG_BUFFER,
          cid: ADNV_LOGO_CID,
          contentType: 'image/jpeg',
          contentDisposition: 'inline' as const,
        },
      ]
    : []
  const attachments = [...inlineLogoAttachment, ...(details.attachments ?? [])]

  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      await transporter.sendMail({
        from: sender,
        replyTo: sender,
        to: details.to,
        subject: details.subject,
        text: details.text,
        ...(details.html ? { html: details.html } : {}),
        ...(attachments.length > 0 ? { attachments } : {}),
      })
      return 'sent'
    } catch (error) {
      if (attempt < 2 && isTransientSmtpError(error)) {
        await new Promise((resolve) => setTimeout(resolve, 500 * (attempt + 1)))
        continue
      }
      const smtpError =
        error && typeof error === 'object'
          ? (error as { code?: unknown; responseCode?: unknown })
          : undefined
      console.error(`${details.context} email delivery failed.`, {
        referenceId: details.referenceId,
        recipientType: details.recipientType,
        ...(typeof smtpError?.code === 'string' ? { code: smtpError.code } : {}),
        ...(typeof smtpError?.responseCode === 'number'
          ? { responseCode: smtpError.responseCode }
          : {}),
        error: sanitizeSmtpErrorMessage(error),
      })
      return 'failed'
    }
  }
  return 'failed'
}
