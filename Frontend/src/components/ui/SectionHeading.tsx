export type SectionHeadingAlign = 'left' | 'center'

export interface SectionHeadingProps {
  eyebrow?: string
  title: string
  description?: string
  align?: SectionHeadingAlign
  className?: string
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  className = '',
}: SectionHeadingProps) {
  const alignmentClasses =
    align === 'center' ? 'mx-auto text-center items-center' : 'text-left items-start'

  return (
    <div className={`flex max-w-2xl flex-col gap-3 ${alignmentClasses} ${className}`.trim()}>
      {eyebrow && (
        <span className="inline-flex items-center rounded-full bg-light-blue px-3 py-1 text-xs font-bold uppercase tracking-widest text-secondary">
          {eyebrow}
        </span>
      )}
      <h2 className="text-2xl font-bold tracking-tight text-primary sm:text-3xl">
        {title}
      </h2>
      {description && (
        <p className="text-base leading-relaxed text-text-secondary">
          {description}
        </p>
      )}
    </div>
  )
}
