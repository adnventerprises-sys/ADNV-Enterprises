import { useEffect, useMemo, useState } from 'react'
import {
  BarChart3,
  Briefcase,
  Building2,
  ClipboardList,
  Download,
  FileText,
  LineChart,
  Mail,
  PieChart,
  TrendingUp,
  Users,
} from 'lucide-react'
import { AnalyticsChart } from '../../components/admin/AnalyticsChart'
import { ReportCard } from '../../components/admin/ReportCard'
import { Badge, Button, Card } from '../../components/ui'
import { getAdminReports, type AdminReportData } from '../../services/reports'

const DATE_RANGES = [
  'Today',
  'Last 7 Days',
  'Last 30 Days',
  'Last 3 Months',
  'This Year',
  'Custom Range',
] as const

const REPORT_TYPES = [
  'All Reports',
  'Jobs',
  'Candidates',
  'Employers',
  'Applications',
  'Hiring Requirements',
  'Enquiries',
] as const

type ReportType = (typeof REPORT_TYPES)[number]

const REPORT_CATEGORIES = [
  {
    title: 'Recruitment Overview',
    description: 'High-level summary of recruitment operations across the platform.',
    icon: BarChart3,
    reportType: 'All Reports',
  },
  {
    title: 'Job Posting Summary',
    description: 'Overview of job postings by industry and application activity.',
    icon: Briefcase,
    reportType: 'Jobs',
  },
  {
    title: 'Candidate Registration Summary',
    description: 'Summary of candidate registrations during the selected period.',
    icon: Users,
    reportType: 'Candidates',
  },
  {
    title: 'Employer Summary',
    description: 'Overview of employer registrations during the selected period.',
    icon: Building2,
    reportType: 'Employers',
  },
  {
    title: 'Application Pipeline',
    description: 'Applications grouped by their current recruitment stage.',
    icon: FileText,
    reportType: 'Applications',
  },
  {
    title: 'Hiring Requirements Summary',
    description: 'Employer staffing requirements submitted during the selected period.',
    icon: ClipboardList,
    reportType: 'Hiring Requirements',
  },
  {
    title: 'Contact Enquiries Summary',
    description: 'Website enquiries submitted during the selected period.',
    icon: Mail,
    reportType: 'Enquiries',
  },
] as const satisfies ReadonlyArray<{
  title: string
  description: string
  icon: typeof BarChart3
  reportType: ReportType
}>

const ANALYTICS_PANELS = [
  {
    title: 'Jobs by Industry',
    icon: PieChart,
    reportType: 'Jobs',
    chartKey: 'jobsByIndustry',
    timeline: false,
  },
  {
    title: 'Applications by Status',
    icon: BarChart3,
    reportType: 'Applications',
    chartKey: 'applicationsByStatus',
    timeline: false,
  },
  {
    title: 'Candidate Registration Trends',
    icon: TrendingUp,
    reportType: 'Candidates',
    chartKey: 'candidateRegistrations',
    timeline: true,
  },
  {
    title: 'Employer Registration Trends',
    icon: LineChart,
    reportType: 'Employers',
    chartKey: 'employerRegistrations',
    timeline: true,
  },
  {
    title: 'Hiring Requirement Trends',
    icon: BarChart3,
    reportType: 'Hiring Requirements',
    chartKey: 'requirementSubmissions',
    timeline: true,
  },
  {
    title: 'Enquiry Trends',
    icon: TrendingUp,
    reportType: 'Enquiries',
    chartKey: 'enquirySubmissions',
    timeline: true,
  },
] as const satisfies ReadonlyArray<{
  title: string
  icon: typeof BarChart3
  reportType: Exclude<ReportType, 'All Reports'>
  chartKey: keyof AdminReportData['charts']
  timeline: boolean
}>

type AnalyticsPanel = (typeof ANALYTICS_PANELS)[number]

function toDateInputValue(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function getDefaultCustomStart(): string {
  const date = new Date()
  date.setDate(date.getDate() - 29)
  return toDateInputValue(date)
}

function getDateBounds(
  range: (typeof DATE_RANGES)[number],
  customFrom: string,
  customTo: string,
): { dateFrom: string; dateTo: string } {
  const today = new Date()
  const dateTo = toDateInputValue(today)

  switch (range) {
    case 'Today':
      return { dateFrom: dateTo, dateTo }
    case 'Last 7 Days': {
      const start = new Date(today)
      start.setDate(start.getDate() - 6)
      return { dateFrom: toDateInputValue(start), dateTo }
    }
    case 'Last 30 Days': {
      const start = new Date(today)
      start.setDate(start.getDate() - 29)
      return { dateFrom: toDateInputValue(start), dateTo }
    }
    case 'Last 3 Months': {
      const start = new Date(today)
      start.setMonth(start.getMonth() - 3)
      return { dateFrom: toDateInputValue(start), dateTo }
    }
    case 'This Year':
      return { dateFrom: `${today.getFullYear()}-01-01`, dateTo }
    case 'Custom Range':
      return { dateFrom: customFrom, dateTo: customTo }
  }
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : 'Reports could not be loaded. Please try again.'
}

function csvCell(value: string | number): string {
  const text = String(value)
  const safeText = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text
  return `"${safeText.replace(/"/g, '""')}"`
}

function downloadCsv(
  report: AdminReportData,
  dateFrom: string,
  dateTo: string,
  industry: string,
  location: string,
  panels: readonly AnalyticsPanel[],
): void {
  const rows: Array<Array<string | number>> = [
    ['Report', 'Metric', 'Value'],
    ['Filters', 'Date from', dateFrom],
    ['Filters', 'Date to', dateTo],
    ['Filters', 'Industry', industry || 'All Industries'],
    ['Filters', 'Location', location || 'All Locations'],
    ...Object.entries(report.summary).map(([label, count]) => [
      'Summary',
      label,
      count,
    ]),
  ]

  panels.forEach((panel) => {
    report.charts[panel.chartKey].forEach(({ label, count }) => {
      rows.push([panel.title, label, count])
    })
  })

  const csv = rows.map((row) => row.map(csvCell).join(',')).join('\r\n')
  const url = URL.createObjectURL(new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' }))
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = `adnv-reports-${dateFrom}-to-${dateTo}.csv`
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function AdminReports() {
  const [dateRange, setDateRange] =
    useState<(typeof DATE_RANGES)[number]>('Last 30 Days')
  const [customDateFrom, setCustomDateFrom] = useState(getDefaultCustomStart)
  const [customDateTo, setCustomDateTo] = useState(() => toDateInputValue(new Date()))
  const [industry, setIndustry] = useState('')
  const [location, setLocation] = useState('')
  const [reportType, setReportType] = useState<ReportType>('All Reports')
  const [report, setReport] = useState<AdminReportData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [retryCount, setRetryCount] = useState(0)

  const dateBounds = useMemo(
    () => getDateBounds(dateRange, customDateFrom, customDateTo),
    [dateRange, customDateFrom, customDateTo],
  )

  useEffect(() => {
    if (dateBounds.dateFrom > dateBounds.dateTo) {
      setReport(null)
      setIsLoading(false)
      setError('The start date must be on or before the end date.')
      return
    }

    const controller = new AbortController()
    setIsLoading(true)
    setReport(null)
    setError(null)

    getAdminReports(
      {
        ...dateBounds,
        ...(industry ? { industry } : {}),
        ...(location ? { location } : {}),
      },
      controller.signal,
    )
      .then(setReport)
      .catch((requestError: unknown) => {
        if (!controller.signal.aborted) setError(getErrorMessage(requestError))
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false)
      })

    return () => controller.abort()
  }, [dateBounds, industry, location, retryCount])

  const visiblePanels = useMemo(
    () =>
      reportType === 'All Reports'
        ? ANALYTICS_PANELS
        : ANALYTICS_PANELS.filter((panel) => panel.reportType === reportType),
    [reportType],
  )

  const summaryCards = [
    { label: 'Total Candidates', key: 'totalCandidates', icon: Users },
    { label: 'Total Employers', key: 'totalEmployers', icon: Building2 },
    { label: 'Total Jobs', key: 'totalJobs', icon: Briefcase },
    { label: 'Total Applications', key: 'totalApplications', icon: FileText },
    { label: 'Hiring Requirements', key: 'totalRequirements', icon: ClipboardList },
    { label: 'Contact Enquiries', key: 'totalEnquiries', icon: Mail },
  ] as const

  const handleViewReport = (nextReportType: string) => {
    if (REPORT_TYPES.includes(nextReportType as ReportType)) {
      setReportType(nextReportType as ReportType)
      document
        .getElementById('analytics-overview')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  const handleCsvExport = () => {
    if (!report) return
    downloadCsv(
      report,
      dateBounds.dateFrom,
      dateBounds.dateTo,
      industry,
      location,
      visiblePanels,
    )
  }

  return (
    <div
      id="admin-reports-print"
      className="mx-auto max-w-6xl space-y-6"
      aria-busy={isLoading}
    >
      <style>{`
        @media print {
          @page { margin: 14mm; }
          body * { visibility: hidden !important; }
          #admin-reports-print,
          #admin-reports-print * { visibility: visible !important; }
          #admin-reports-print {
            position: absolute !important;
            inset: 0 auto auto 0 !important;
            width: 100% !important;
            max-width: none !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          #admin-reports-print .print-hide { display: none !important; }
          #admin-reports-print .report-chart { break-inside: avoid; }
        }
      `}</style>

      <Card hoverable={false}>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-primary">Reports &amp; Analytics</h1>
            <p className="mt-1 text-sm text-text-secondary">
              Recruitment activity and hiring performance for the selected period.
            </p>
            <p className="mt-1 text-xs text-text-secondary">
              {dateBounds.dateFrom} to {dateBounds.dateTo}
            </p>
          </div>
          <div className="print-hide flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleCsvExport}
              disabled={!report || isLoading}
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>CSV Export</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => window.print()}
              disabled={!report || isLoading}
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>PDF / Print</span>
            </Button>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <Badge variant="neutral">
            {isLoading ? 'Loading live report data…' : 'Live report data'}
          </Badge>
          <span className="text-xs text-text-secondary">
            Industry and location apply where those fields are available.
          </span>
        </div>
      </Card>

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-300 bg-red-50 p-3.5 text-sm text-red-800"
        >
          <span>{error}</span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setRetryCount((count) => count + 1)}
          >
            Retry
          </Button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {summaryCards.map(({ label, key, icon: Icon }) => (
          <Card key={key} hoverable={false} className="flex items-center gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
                {label}
              </p>
              <p className="mt-1 text-base font-bold text-primary">
                {isLoading ? 'Loading…' : report ? report.summary[key].toLocaleString() : '—'}
              </p>
              <p className="mt-0.5 text-xs text-text-secondary">In selected period</p>
            </div>
          </Card>
        ))}
      </div>

      <Card hoverable={false}>
        <h2 className="mb-3 text-base font-bold text-primary">Report Filters</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <select
            value={dateRange}
            onChange={(event) =>
              setDateRange(event.target.value as (typeof DATE_RANGES)[number])
            }
            aria-label="Date Range"
            className="h-10 rounded-lg border border-border bg-surface px-3 text-sm text-text-dark"
          >
            {DATE_RANGES.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>

          <select
            value={industry}
            onChange={(event) => setIndustry(event.target.value)}
            aria-label="Industry"
            className="h-10 rounded-lg border border-border bg-surface px-3 text-sm text-text-dark"
          >
            <option value="">All Industries</option>
            {(report?.filterOptions.industries ?? []).map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>

          <select
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            aria-label="Location"
            className="h-10 rounded-lg border border-border bg-surface px-3 text-sm text-text-dark"
          >
            <option value="">All Locations</option>
            {(report?.filterOptions.locations ?? []).map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>

          <select
            value={reportType}
            onChange={(event) => setReportType(event.target.value as ReportType)}
            aria-label="Report Type"
            className="h-10 rounded-lg border border-border bg-surface px-3 text-sm text-text-dark"
          >
            {REPORT_TYPES.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        {dateRange === 'Custom Range' && (
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="text-sm text-text-secondary">
              Start date
              <input
                type="date"
                value={customDateFrom}
                max={customDateTo}
                onChange={(event) => setCustomDateFrom(event.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-dark"
              />
            </label>
            <label className="text-sm text-text-secondary">
              End date
              <input
                type="date"
                value={customDateTo}
                min={customDateFrom}
                onChange={(event) => setCustomDateTo(event.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-dark"
              />
            </label>
          </div>
        )}
      </Card>

      <div className="print-hide">
        <h2 className="text-lg font-bold text-primary">Report Categories</h2>
        <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {REPORT_CATEGORIES.map((category) => (
            <ReportCard
              key={category.title}
              title={category.title}
              description={category.description}
              icon={category.icon}
              reportType={category.reportType}
              selected={reportType === category.reportType}
              onViewReport={handleViewReport}
            />
          ))}
        </div>
      </div>

      <div id="analytics-overview">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-primary">Analytics Overview</h2>
          {reportType !== 'All Reports' && (
            <button
              type="button"
              className="print-hide text-sm font-medium text-secondary hover:underline"
              onClick={() => setReportType('All Reports')}
            >
              Show all reports
            </button>
          )}
        </div>
        <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {visiblePanels.map((panel) => (
            <div key={panel.chartKey} className="report-chart">
              <AnalyticsChart
                title={panel.title}
                icon={panel.icon}
                data={report?.charts[panel.chartKey] ?? []}
                timeline={panel.timeline}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
