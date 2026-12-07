import { env } from '../config/env.js'

export const ADNV_BRAND = {
  companyName: 'ADNV Enterprises',
  tagline: 'Build Your Career With ADNV',
  location: 'Kukatpally, Hyderabad, Telangana, India',
  navyPrimary: '#102A43',
  navyDeep: '#0B2239',
  navySecondary: '#1769AA',
  yellowPrimary: '#F5B71A',
  yellowSoft: '#FEF9C3',
  yellowBorder: '#FCD34D',
  white: '#FFFFFF',
  canvasBg: '#F4F7FB',
  surfaceMuted: '#F8FAFC',
  border: '#E2E8F0',
  textDark: '#1E293B',
  textBody: '#334155',
  textMuted: '#64748B',
} as const

export type DetailBadgeTone = 'navy' | 'yellow' | 'success' | 'danger' | 'neutral'
export type CalloutTone = 'navy' | 'yellow' | 'success' | 'danger'

export interface EmailDetailRow {
  label: string
  value: string
  badgeTone?: DetailBadgeTone
  monospace?: boolean
}

export interface EmailExtraSection {
  heading: string
  body: string
}

export interface EmailCallout {
  title?: string
  body: string
  tone?: CalloutTone
}

export interface EmailCallToAction {
  label: string
  url: string
  helperText?: string
}

export interface BrandedEmailOptions {
  subject: string
  previewText?: string
  categoryLabel: string
  heading: string
  greeting: string
  introParagraphs: string[]
  detailsTitle?: string
  detailsRows?: EmailDetailRow[]
  callout?: EmailCallout
  cta?: EmailCallToAction
  extraSections?: EmailExtraSection[]
  closingParagraphs?: string[]
  signOffName?: string
  footerNote: string
  logoUrl?: string
  supportEmail?: string
}

export interface RenderedEmailContent {
  subject: string
  text: string
  html: string
}

export function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

function formatTextParagraphsHtml(text: string): string {
  return escapeHtml(text).replaceAll('\r\n', '\n').replaceAll('\n', '<br />')
}

function getBadgeStyle(tone: DetailBadgeTone): string {
  switch (tone) {
    case 'yellow':
      return 'background-color:#FEF3C7;color:#92400E;border:1px solid #F5B71A;'
    case 'success':
      return 'background-color:#DCFCE7;color:#166534;border:1px solid #86EFAC;'
    case 'danger':
      return 'background-color:#FEE2E2;color:#991B1B;border:1px solid #FCA5A5;'
    case 'neutral':
      return 'background-color:#F1F5F9;color:#334155;border:1px solid #CBD5E1;'
    case 'navy':
    default:
      return 'background-color:#EAF3FC;color:#102A43;border:1px solid #BFDBFE;'
  }
}

function getCalloutPalette(tone: CalloutTone): {
  bg: string
  border: string
  accent: string
  titleColor: string
} {
  switch (tone) {
    case 'yellow':
      return {
        bg: '#FFFBEB',
        border: '#FDE68A',
        accent: '#F5B71A',
        titleColor: '#92400E',
      }
    case 'success':
      return {
        bg: '#F0FDF4',
        border: '#BBF7D0',
        accent: '#16A34A',
        titleColor: '#166534',
      }
    case 'danger':
      return {
        bg: '#FEF2F2',
        border: '#FECACA',
        accent: '#DC2626',
        titleColor: '#991B1B',
      }
    case 'navy':
    default:
      return {
        bg: '#F0F6FC',
        border: '#D6E6F7',
        accent: '#102A43',
        titleColor: '#102A43',
      }
  }
}

export const ADNV_LOGO_CID = 'adnv-logo@adnventerprises.in'
export const ADNV_LOGO_CID_SRC = `cid:${ADNV_LOGO_CID}`

export function getResolvedLogoUrl(overrideUrl?: string): string {
  return overrideUrl ?? ADNV_LOGO_CID_SRC
}

export function renderAdnvBrandedEmail(options: BrandedEmailOptions): RenderedEmailContent {
  const logoUrl = getResolvedLogoUrl(options.logoUrl)
  const supportEmail = options.supportEmail ?? env.EMAIL_FROM
  const signOffName = options.signOffName ?? `${ADNV_BRAND.companyName} Recruitment Team`
  const currentYear = new Date().getUTCFullYear()
  const previewText = options.previewText ?? `${options.heading} — ${ADNV_BRAND.companyName}`

  const textLines: string[] = [
    `${ADNV_BRAND.companyName} | ${ADNV_BRAND.tagline}`,
    '='.repeat(54),
    options.heading,
    '',
    options.greeting,
    '',
    ...options.introParagraphs.flatMap((paragraph) => [paragraph, '']),
  ]

  if (options.detailsRows?.length) {
    if (options.detailsTitle) {
      textLines.push(options.detailsTitle.toUpperCase())
    }
    for (const row of options.detailsRows) {
      textLines.push(`${row.label}: ${row.value}`)
    }
    textLines.push('')
  }

  if (options.callout) {
    if (options.callout.title) {
      textLines.push(`${options.callout.title}:`)
    }
    textLines.push(options.callout.body, '')
  }

  if (options.cta) {
    textLines.push(`${options.cta.label}: ${options.cta.url}`)
    if (options.cta.helperText) {
      textLines.push(options.cta.helperText)
    }
    textLines.push('')
  }

  if (options.extraSections?.length) {
    for (const section of options.extraSections) {
      textLines.push(`${section.heading}:`, section.body, '')
    }
  }

  if (options.closingParagraphs?.length) {
    textLines.push(...options.closingParagraphs.flatMap((paragraph) => [paragraph, '']))
  }

  textLines.push(
    'Regards,',
    signOffName,
    '',
    '---',
    `${ADNV_BRAND.companyName} — ${ADNV_BRAND.tagline}`,
    ADNV_BRAND.location,
    ...(supportEmail ? [`Email: ${supportEmail}`] : []),
    options.footerNote,
  )

  const detailsRowsHtml = options.detailsRows?.length
    ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;background-color:${ADNV_BRAND.surfaceMuted};border:1px solid ${ADNV_BRAND.border};border-radius:10px;margin:0 0 20px;">
        ${
          options.detailsTitle
            ? `<tr>
                <td style="padding:12px 16px 8px;border-bottom:1px solid ${ADNV_BRAND.border};font-size:12px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:${ADNV_BRAND.navyPrimary};">
                  ${escapeHtml(options.detailsTitle)}
                </td>
              </tr>`
            : ''
        }
        <tr>
          <td style="padding:12px 16px;">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;font-size:14px;line-height:1.5;">
              ${options.detailsRows
                .map((row, index) => {
                  const rowBorder =
                    index < (options.detailsRows?.length ?? 0) - 1
                      ? `border-bottom:1px solid ${ADNV_BRAND.border};`
                      : ''
                  const valueHtml = row.badgeTone
                    ? `<span style="display:inline-block;${getBadgeStyle(row.badgeTone)}font-weight:700;padding:3px 10px;border-radius:999px;font-size:12px;line-height:1.3;">${escapeHtml(row.value)}</span>`
                    : `<span style="${row.monospace ? "font-family:Consolas,'Courier New',monospace;font-size:12px;color:#475569;" : `font-weight:600;color:${ADNV_BRAND.navyPrimary};`}">${escapeHtml(row.value)}</span>`

                  return `<tr>
                      <td valign="top" style="padding:7px 10px 7px 0;${rowBorder}color:${ADNV_BRAND.textMuted};width:40%;vertical-align:top;">
                        ${escapeHtml(row.label)}
                      </td>
                      <td valign="top" style="padding:7px 0;${rowBorder}vertical-align:top;word-break:break-word;">
                        ${valueHtml}
                      </td>
                    </tr>`
                })
                .join('')}
            </table>
          </td>
        </tr>
      </table>`
    : ''

  const calloutHtml = options.callout
    ? (() => {
        const palette = getCalloutPalette(options.callout.tone ?? 'navy')
        return `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;background-color:${palette.bg};border:1px solid ${palette.border};border-left:4px solid ${palette.accent};border-radius:8px;margin:0 0 20px;">
            <tr>
              <td style="padding:14px 16px;">
                ${
                  options.callout.title
                    ? `<p style="margin:0 0 6px;font-size:13px;font-weight:700;color:${palette.titleColor};">
                        ${escapeHtml(options.callout.title)}
                      </p>`
                    : ''
                }
                <p style="margin:0;font-size:14px;line-height:1.6;color:${ADNV_BRAND.textBody};">
                  ${formatTextParagraphsHtml(options.callout.body)}
                </p>
              </td>
            </tr>
          </table>`
      })()
    : ''

  const ctaHtml = options.cta
    ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;margin:4px 0 22px;">
        <tr>
          <td align="left" style="padding:4px 0 10px;">
            <table role="presentation" cellspacing="0" cellpadding="0" border="0">
              <tr>
                <td align="center" bgcolor="${ADNV_BRAND.navyPrimary}" style="background-color:${ADNV_BRAND.navyPrimary};border-radius:8px;border-bottom:3px solid ${ADNV_BRAND.yellowPrimary};">
                  <a href="${escapeHtml(options.cta.url)}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:12px 24px;font-size:14px;font-weight:700;color:#ffffff;text-decoration:none;border-radius:8px;">
                    ${escapeHtml(options.cta.label)}
                  </a>
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <tr>
          <td style="font-size:12px;line-height:1.5;color:${ADNV_BRAND.textMuted};word-break:break-all;">
            ${
              options.cta.helperText
                ? `${escapeHtml(options.cta.helperText)}<br />`
                : 'If the button above does not work, copy and open this link in your browser:<br />'
            }
            <a href="${escapeHtml(options.cta.url)}" target="_blank" rel="noopener noreferrer" style="color:${ADNV_BRAND.navySecondary};text-decoration:underline;">
              ${escapeHtml(options.cta.url)}
            </a>
          </td>
        </tr>
      </table>`
    : ''

  const extraSectionsHtml = options.extraSections?.length
    ? options.extraSections
        .map(
          (section) => `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;background-color:${ADNV_BRAND.surfaceMuted};border:1px solid ${ADNV_BRAND.border};border-radius:8px;margin:0 0 18px;">
              <tr>
                <td style="padding:14px 16px;">
                  <p style="margin:0 0 6px;font-size:12px;font-weight:700;letter-spacing:0.05em;text-transform:uppercase;color:${ADNV_BRAND.navyPrimary};">
                    ${escapeHtml(section.heading)}
                  </p>
                  <p style="margin:0;font-size:14px;line-height:1.6;color:${ADNV_BRAND.textBody};">
                    ${formatTextParagraphsHtml(section.body)}
                  </p>
                </td>
              </tr>
            </table>`,
        )
        .join('')
    : ''

  const introHtml = options.introParagraphs
    .map(
      (paragraph) =>
        `<p style="margin:0 0 16px;font-size:15px;line-height:1.65;color:${ADNV_BRAND.textBody};">${formatTextParagraphsHtml(paragraph)}</p>`,
    )
    .join('')

  const closingHtml = (options.closingParagraphs ?? [])
    .map(
      (paragraph) =>
        `<p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:${ADNV_BRAND.textBody};">${formatTextParagraphsHtml(paragraph)}</p>`,
    )
    .join('')

  const html = `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta http-equiv="X-UA-Compatible" content="IE=edge" />
    <title>${escapeHtml(options.subject)}</title>
  </head>
  <body style="margin:0;padding:0;background-color:${ADNV_BRAND.canvasBg};font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:${ADNV_BRAND.textDark};-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%;">
    <div style="display:none;max-height:0;overflow:hidden;mso-hide:all;font-size:1px;line-height:1px;color:${ADNV_BRAND.canvasBg};">
      ${escapeHtml(previewText)}
    </div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="${ADNV_BRAND.canvasBg}" style="width:100%;background-color:${ADNV_BRAND.canvasBg};padding:24px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" bgcolor="${ADNV_BRAND.white}" style="width:100%;max-width:600px;background-color:${ADNV_BRAND.white};border:1px solid ${ADNV_BRAND.border};border-radius:14px;overflow:hidden;">
            <!-- Top Brand Accent Bar -->
            <tr>
              <td bgcolor="${ADNV_BRAND.navyPrimary}" style="background-color:${ADNV_BRAND.navyPrimary};height:5px;line-height:5px;font-size:1px;">&nbsp;</td>
            </tr>
            <tr>
              <td bgcolor="${ADNV_BRAND.yellowPrimary}" style="background-color:${ADNV_BRAND.yellowPrimary};height:4px;line-height:4px;font-size:1px;">&nbsp;</td>
            </tr>
            <!-- Official ADNV Enterprises Logo Header -->
            <tr>
              <td align="center" bgcolor="${ADNV_BRAND.white}" style="background-color:${ADNV_BRAND.white};padding:20px 24px 16px;border-bottom:1px solid ${ADNV_BRAND.border};">
                <img src="${escapeHtml(logoUrl)}" alt="${escapeHtml(ADNV_BRAND.companyName)} — ${escapeHtml(ADNV_BRAND.tagline)}" width="240" height="160" style="display:block;width:240px;max-width:100%;height:auto;border:0;outline:none;text-decoration:none;margin:0 auto;" />
              </td>
            </tr>
            <!-- Navy Title Banner -->
            <tr>
              <td bgcolor="${ADNV_BRAND.navyPrimary}" style="background-color:${ADNV_BRAND.navyPrimary};padding:18px 24px;border-bottom:3px solid ${ADNV_BRAND.yellowPrimary};">
                <p style="margin:0;font-size:11px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#FDE68A;">
                  ${escapeHtml(ADNV_BRAND.companyName)} &bull; ${escapeHtml(options.categoryLabel)}
                </p>
                <h1 style="margin:6px 0 0;font-size:21px;line-height:1.3;font-weight:700;color:#ffffff;">
                  ${escapeHtml(options.heading)}
                </h1>
              </td>
            </tr>
            <!-- Main Content -->
            <tr>
              <td style="padding:26px 24px 22px;">
                <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:${ADNV_BRAND.navyPrimary};font-weight:600;">
                  ${formatTextParagraphsHtml(options.greeting)}
                </p>
                ${introHtml}
                ${detailsRowsHtml}
                ${calloutHtml}
                ${ctaHtml}
                ${extraSectionsHtml}
                ${closingHtml}
                <p style="margin:8px 0 0;font-size:14px;line-height:1.6;color:${ADNV_BRAND.textMuted};">
                  Regards,<br />
                  <strong style="color:${ADNV_BRAND.navyPrimary};">${escapeHtml(signOffName)}</strong>
                </p>
              </td>
            </tr>
            <!-- Consistent Branded Footer (Verified Details Only) -->
            <tr>
              <td bgcolor="${ADNV_BRAND.navyDeep}" style="background-color:${ADNV_BRAND.navyDeep};padding:20px 24px;border-top:3px solid ${ADNV_BRAND.yellowPrimary};">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;">
                  <tr>
                    <td style="font-size:14px;font-weight:700;color:#ffffff;padding-bottom:4px;">
                      ${escapeHtml(ADNV_BRAND.companyName)}
                    </td>
                  </tr>
                  <tr>
                    <td style="font-size:12px;font-weight:600;color:#FDE68A;padding-bottom:10px;">
                      ${escapeHtml(ADNV_BRAND.tagline)}
                    </td>
                  </tr>
                  <tr>
                    <td style="font-size:12px;line-height:1.6;color:#CBD5E1;">
                      ${escapeHtml(ADNV_BRAND.location)}
                      ${
                        supportEmail
                          ? `<br />Official Email: <a href="mailto:${escapeHtml(supportEmail)}" style="color:#FDE68A;text-decoration:none;">${escapeHtml(supportEmail)}</a>`
                          : ''
                      }
                    </td>
                  </tr>
                  <tr>
                    <td style="padding-top:12px;border-top:1px solid #1E3A5F;font-size:11px;line-height:1.5;color:#94A3B8;">
                      ${escapeHtml(options.footerNote)}<br />
                      &copy; ${currentYear} ${escapeHtml(ADNV_BRAND.companyName)}. All rights reserved.
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`

  return {
    subject: options.subject,
    text: textLines.join('\n'),
    html,
  }
}
