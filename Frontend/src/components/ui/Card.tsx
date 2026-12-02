import type { HTMLAttributes, ReactNode } from 'react'

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
  hoverable?: boolean
}

export function Card({
  children,
  hoverable = true,
  className = '',
  ...props
}: CardProps) {
  const hoverClasses = hoverable
    ? 'transition-all duration-200 hover:-translate-y-1 hover:border-bright-blue/50 hover:shadow-lg'
    : ''

  return (
    <div
      className={`rounded-2xl border border-border bg-surface p-6 shadow-sm ${hoverClasses} ${className}`.trim()}
      {...props}
    >
      {children}
    </div>
  )
}
