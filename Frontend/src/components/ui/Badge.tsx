import type { ReactNode } from 'react'

export type BadgeVariant = 'primary' | 'success' | 'neutral'

export interface BadgeProps {
  variant?: BadgeVariant
  children: ReactNode
  className?: string
}

const variantClasses: Record<BadgeVariant, string> = {
  primary: 'bg-light-blue text-secondary border-secondary/20',
  success: 'bg-success/10 text-success border-success/20',
  neutral: 'bg-background text-text-secondary border-border',
}

export function Badge({
  variant = 'neutral',
  children,
  className = '',
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${variantClasses[variant]} ${className}`.trim()}
    >
      {children}
    </span>
  )
}
