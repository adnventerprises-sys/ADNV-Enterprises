import type { LucideIcon } from 'lucide-react'
import { Card } from '../ui'
import type { ReportBucket } from '../../services/reports'

export interface AnalyticsChartProps {
  title: string
  icon: LucideIcon
  data: ReportBucket[]
  timeline?: boolean
}

function formatCount(count: number): string {
  return new Intl.NumberFormat().format(count)
}

export function AnalyticsChart({
  title,
  icon: Icon,
  data,
  timeline = false,
}: AnalyticsChartProps) {
  const maxCount = Math.max(1, ...data.map(({ count }) => count))

  return (
    <Card hoverable={false} className="flex min-h-64 flex-col">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <h3 className="text-base font-bold text-primary">{title}</h3>
        <Icon className="h-4 w-4 text-secondary" aria-hidden="true" />
      </div>

      {data.length === 0 ? (
        <p className="flex flex-1 items-center justify-center py-10 text-sm text-text-secondary">
          No records match these filters.
        </p>
      ) : timeline ? (
        <div className="mt-5 flex flex-1 flex-col justify-end">
          <div
            role="img"
            aria-label={`${title}: ${data.map(({ label, count }) => `${label}, ${formatCount(count)}`).join('; ')}`}
            className="flex h-36 items-end gap-1 border-b border-border"
          >
            {data.map(({ label, count }) => (
              <div
                key={label}
                title={`${label}: ${formatCount(count)}`}
                className="flex h-full flex-1 items-end"
              >
                <span
                  className="w-full rounded-t-sm bg-secondary/80"
                  style={{
                    height: count === 0 ? '2px' : `${Math.max(6, (count / maxCount) * 100)}%`,
                  }}
                />
              </div>
            ))}
          </div>
          <div className="mt-2 flex justify-between text-xs text-text-secondary">
            <span>{data[0]?.label}</span>
            <span>{data[data.length - 1]?.label}</span>
          </div>
          <ul className="sr-only">
            {data.map(({ label, count }) => (
              <li key={label}>
                {label}: {formatCount(count)}
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="mt-5 flex-1 space-y-3">
          {data.map(({ label, count }) => (
            <div key={label}>
              <div className="mb-1 flex items-center justify-between gap-3 text-xs">
                <span className="truncate text-text-secondary">{label}</span>
                <span className="shrink-0 font-semibold text-primary">
                  {formatCount(count)}
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-primary/10">
                <div
                  className="h-full rounded-full bg-secondary"
                  style={{ width: `${count === 0 ? 0 : Math.max(2, (count / maxCount) * 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  )
}
