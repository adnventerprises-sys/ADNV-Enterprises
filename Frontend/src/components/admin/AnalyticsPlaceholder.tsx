import type { LucideIcon } from 'lucide-react'
import { Card } from '../ui'

export interface AnalyticsPlaceholderProps {
  title: string
  icon: LucideIcon
}

export function AnalyticsPlaceholder({
  title,
  icon: Icon,
}: AnalyticsPlaceholderProps) {
  return (
    <Card hoverable={false} className="flex flex-col justify-between">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <h3 className="text-base font-bold text-primary">{title}</h3>
        <Icon className="h-4 w-4 text-secondary" aria-hidden="true" />
      </div>
      <div className="flex flex-col items-center justify-center py-10 text-center">
        <Icon className="h-10 w-10 text-text-secondary/60" aria-hidden="true" />
        <p className="mt-3 max-w-xs text-sm text-text-secondary">
          Analytics data will appear here after backend integration.
        </p>
      </div>
    </Card>
  )
}
