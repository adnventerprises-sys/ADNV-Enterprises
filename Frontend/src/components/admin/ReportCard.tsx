import type { LucideIcon } from 'lucide-react'
import { Badge, Button, Card } from '../ui'

export interface ReportCardProps {
  title: string
  description: string
  icon: LucideIcon
  reportType: string
  selected: boolean
  onViewReport: (reportType: string) => void
}

export function ReportCard({
  title,
  description,
  icon: Icon,
  reportType,
  selected,
  onViewReport,
}: ReportCardProps) {
  return (
    <Card className="flex h-full flex-col justify-between">
      <div>
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Icon className="h-5 w-5" aria-hidden="true" />
          </span>
          <Badge variant="neutral">{selected ? 'Selected' : 'Available'}</Badge>
        </div>
        <h3 className="text-base font-bold text-primary">{title}</h3>
        <p className="mt-1.5 text-sm text-text-secondary">{description}</p>
      </div>

      <div className="mt-5 pt-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onViewReport(reportType)}
          className="w-full"
        >
          View Report
        </Button>
      </div>
    </Card>
  )
}
