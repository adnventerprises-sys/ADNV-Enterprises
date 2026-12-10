const DEFAULT_WHATSAPP_NUMBER = '917702770893'
const DEFAULT_WHATSAPP_MESSAGE =
  'Hello ADNV Enterprises, I would like to know more about your services.'
const DEFAULT_WHATSAPP_TOOLTIP = 'Chat with us on WhatsApp'

export interface WhatsAppButtonProps {
  phoneNumber?: string
  message?: string
  tooltip?: string
  className?: string
}

export function buildWhatsAppUrl(
  phoneNumber: string = DEFAULT_WHATSAPP_NUMBER,
  message: string = DEFAULT_WHATSAPP_MESSAGE,
): string {
  const digitsOnly = phoneNumber.replace(/\D/g, '')
  const trimmedMessage = message.trim()
  return trimmedMessage
    ? `https://wa.me/${digitsOnly}?text=${encodeURIComponent(trimmedMessage)}`
    : `https://wa.me/${digitsOnly}`
}

export function WhatsAppButton({
  phoneNumber = DEFAULT_WHATSAPP_NUMBER,
  message = DEFAULT_WHATSAPP_MESSAGE,
  tooltip = DEFAULT_WHATSAPP_TOOLTIP,
  className = '',
}: WhatsAppButtonProps) {
  const href = buildWhatsAppUrl(phoneNumber, message)

  return (
    <div
      className={`fixed bottom-4 right-4 z-50 flex items-center gap-3 sm:bottom-6 sm:right-6 ${className}`.trim()}
    >
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={tooltip}
        title={tooltip}
        className="group relative flex h-13 w-13 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_8px_24px_rgba(37,211,102,0.42)] transition-all duration-300 hover:scale-110 hover:bg-[#20BD5A] hover:shadow-[0_12px_28px_rgba(37,211,102,0.55)] active:scale-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#25D366]/40 sm:h-14 sm:w-14"
      >
        {/* Subtle ambient pulse ring */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full bg-[#25D366]/40 motion-safe:animate-ping [animation-duration:2.6s]"
        />

        {/* Desktop hover/focus tooltip */}
        <span
          role="tooltip"
          className="pointer-events-none absolute right-full mr-3 hidden whitespace-nowrap rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-white shadow-lg opacity-0 translate-x-1 transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 sm:block"
        >
          {tooltip}
          <span
            aria-hidden="true"
            className="absolute top-1/2 -right-1 h-2 w-2 -translate-y-1/2 rotate-45 bg-primary"
          />
        </span>

        {/* Official WhatsApp glyph */}
        <svg
          viewBox="0 0 32 32"
          className="relative h-7 w-7 fill-current sm:h-7.5 sm:w-7.5"
          aria-hidden="true"
        >
          <path d="M16.002 3.2c-7.06 0-12.8 5.74-12.8 12.8 0 2.256.59 4.457 1.71 6.397L3.1 28.8l6.565-1.722a12.74 12.74 0 0 0 6.337 1.682h.005c7.058 0 12.797-5.74 12.797-12.8 0-3.42-1.331-6.634-3.75-9.052A12.716 12.716 0 0 0 16.002 3.2Zm7.457 18.215c-.315.887-1.832 1.696-2.55 1.804-.65.098-1.473.139-2.377-.15-.548-.175-1.251-.407-2.152-.796-3.786-1.635-6.259-5.447-6.448-5.7-.189-.252-1.54-2.049-1.54-3.909 0-1.86.976-2.775 1.322-3.153.346-.378.756-.472 1.008-.472.252 0 .504.002.725.013.232.011.544-.088.851.648.315.756 1.071 2.615 1.165 2.804.095.189.158.41.032.662-.126.252-.189.41-.378.63-.189.22-.398.492-.567.66-.189.189-.386.394-.166.772.22.378.98 1.616 2.104 2.618 1.445 1.288 2.664 1.688 3.042 1.877.378.189.598.158.818-.095.22-.252.945-1.102 1.197-1.48.252-.378.504-.315.85-.189.347.126 2.205 1.04 2.583 1.229.378.189.63.284.725.441.094.157.094.913-.221 1.8Z" />
        </svg>
      </a>
    </div>
  )
}
