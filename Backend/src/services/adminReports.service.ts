import { Prisma } from '../generated/prisma/client.js'
import { CatalogStatus } from '../generated/prisma/enums.js'
import { prisma } from '../config/prisma.js'
import type {
  AdminReportData,
  AdminReportQuery,
  ReportBucket,
} from '../types/adminReports.types.js'

interface DateRange {
  from: Date
  before: Date
}

interface TrendRow {
  period: Date
  count: bigint
}

function createDateRange(query: AdminReportQuery): DateRange {
  const from = new Date(`${query.dateFrom}T00:00:00.000Z`)
  const before = new Date(`${query.dateTo}T00:00:00.000Z`)
  before.setUTCDate(before.getUTCDate() + 1)
  return { from, before }
}

function getBucketSize({ from, before }: DateRange): 'day' | 'week' | 'month' {
  const days = (before.getTime() - from.getTime()) / (24 * 60 * 60 * 1000)
  if (days <= 45) return 'day'
  if (days <= 180) return 'week'
  return 'month'
}

function getTrendLabel(period: Date, bucket: 'day' | 'week' | 'month'): string {
  const date = period.toISOString().slice(0, 10)
  return bucket === 'month' ? date.slice(0, 7) : date
}

async function getTimeSeries(
  fromClause: string,
  dateColumn: string,
  dateRange: DateRange,
  bucket: 'day' | 'week' | 'month',
  filters: Prisma.Sql[] = [],
): Promise<ReportBucket[]> {
  const conditions = [
    Prisma.sql`${Prisma.raw(dateColumn)} >= ${dateRange.from}`,
    Prisma.sql`${Prisma.raw(dateColumn)} < ${dateRange.before}`,
    ...filters,
  ]
  const rows = await prisma.$queryRaw<TrendRow[]>(Prisma.sql`
    SELECT
      date_trunc(${Prisma.raw(`'${bucket}'`)}, ${Prisma.raw(dateColumn)}) AS period,
      COUNT(*) AS count
    FROM ${Prisma.raw(fromClause)}
    WHERE ${Prisma.join(conditions, ' AND ')}
    GROUP BY period
    ORDER BY period ASC
  `)

  return rows.map(({ period, count }) => ({
    label: getTrendLabel(period, bucket),
    count: Number(count),
  }))
}

function contains(value: string): string {
  return `%${value}%`
}

export async function getAdminReports(
  query: AdminReportQuery,
): Promise<AdminReportData> {
  const dateRange = createDateRange(query)
  const bucket = getBucketSize(dateRange)
  const createdAt = { gte: dateRange.from, lt: dateRange.before }

  const candidateWhere: Prisma.CandidateProfileWhereInput = {
    createdAt,
    ...(query.industry
      ? {
          settings: {
            is: { preferredIndustries: { has: query.industry } },
          },
        }
      : {}),
    ...(query.location
      ? {
          OR: [
            { currentLocation: { contains: query.location, mode: 'insensitive' } },
            { preferredLocation: { contains: query.location, mode: 'insensitive' } },
            {
              settings: {
                is: { preferredLocations: { has: query.location } },
              },
            },
          ],
        }
      : {}),
  }

  const employerWhere: Prisma.EmployerProfileWhereInput = {
    createdAt,
    ...(query.industry
      ? { industry: { contains: query.industry, mode: 'insensitive' } }
      : {}),
    ...(query.location
      ? { companyLocation: { contains: query.location, mode: 'insensitive' } }
      : {}),
  }

  const jobWhere: Prisma.JobWhereInput = {
    createdAt,
    ...(query.industry
      ? { industry: { contains: query.industry, mode: 'insensitive' } }
      : {}),
    ...(query.location
      ? {
          OR: [
            { city: { contains: query.location, mode: 'insensitive' } },
            { state: { contains: query.location, mode: 'insensitive' } },
            { workLocation: { contains: query.location, mode: 'insensitive' } },
          ],
        }
      : {}),
  }

  const applicationAnd: Prisma.JobApplicationWhereInput[] = [
    { createdAt },
    ...(query.industry
      ? [
          {
            job: {
              is: {
                industry: { contains: query.industry, mode: 'insensitive' as const },
              },
            },
          },
        ]
      : []),
    ...(query.location
      ? [
          {
            OR: [
              {
                currentLocation: {
                  contains: query.location,
                  mode: 'insensitive' as const,
                },
              },
              {
                job: {
                  is: {
                    OR: [
                      {
                        city: {
                          contains: query.location,
                          mode: 'insensitive' as const,
                        },
                      },
                      {
                        state: {
                          contains: query.location,
                          mode: 'insensitive' as const,
                        },
                      },
                      {
                        workLocation: {
                          contains: query.location,
                          mode: 'insensitive' as const,
                        },
                      },
                    ],
                  },
                },
              },
            ],
          },
        ]
      : []),
  ]
  const applicationWhere: Prisma.JobApplicationWhereInput = { AND: applicationAnd }

  const requirementWhere: Prisma.EmployerRequirementWhereInput = {
    submittedAt: createdAt,
    ...(query.industry
      ? { industry: { contains: query.industry, mode: 'insensitive' } }
      : {}),
    ...(query.location
      ? {
          OR: [
            { jobLocation: { contains: query.location, mode: 'insensitive' } },
            { companyLocation: { contains: query.location, mode: 'insensitive' } },
          ],
        }
      : {}),
  }

  const enquiryWhere: Prisma.ContactEnquiryWhereInput = { submittedAt: createdAt }
  const locationLike = query.location ? contains(query.location) : undefined
  const industryLike = query.industry ? contains(query.industry) : undefined

  const candidateTrendFilters: Prisma.Sql[] = []
  if (industryLike) {
    candidateTrendFilters.push(
      Prisma.sql`cs."preferredIndustries" @> ARRAY[${query.industry}]::text[]`,
    )
  }
  if (locationLike) {
    candidateTrendFilters.push(
      Prisma.sql`(
        cp."currentLocation" ILIKE ${locationLike}
        OR cp."preferredLocation" ILIKE ${locationLike}
        OR cs."preferredLocations" @> ARRAY[${query.location}]::text[]
      )`,
    )
  }

  const employerTrendFilters: Prisma.Sql[] = []
  if (industryLike) {
    employerTrendFilters.push(Prisma.sql`ep."industry" ILIKE ${industryLike}`)
  }
  if (locationLike) {
    employerTrendFilters.push(
      Prisma.sql`ep."companyLocation" ILIKE ${locationLike}`,
    )
  }

  const requirementTrendFilters: Prisma.Sql[] = []
  if (industryLike) {
    requirementTrendFilters.push(
      Prisma.sql`er."industry" ILIKE ${industryLike}`,
    )
  }
  if (locationLike) {
    requirementTrendFilters.push(
      Prisma.sql`(
        er."jobLocation" ILIKE ${locationLike}
        OR er."companyLocation" ILIKE ${locationLike}
      )`,
    )
  }

  const [
    totalCandidates,
    totalEmployers,
    totalJobs,
    totalApplications,
    totalRequirements,
    totalEnquiries,
    industryGroups,
    applicationStatusGroups,
    activeIndustries,
    jobIndustryOptions,
    requirementIndustryOptions,
    jobLocationOptions,
    candidateLocationOptions,
    candidateRegistrations,
    employerRegistrations,
    requirementSubmissions,
    enquirySubmissions,
  ] = await Promise.all([
    prisma.candidateProfile.count({ where: candidateWhere }),
    prisma.employerProfile.count({ where: employerWhere }),
    prisma.job.count({ where: jobWhere }),
    prisma.jobApplication.count({ where: applicationWhere }),
    prisma.employerRequirement.count({ where: requirementWhere }),
    prisma.contactEnquiry.count({ where: enquiryWhere }),
    prisma.job.groupBy({
      by: ['industry'],
      where: jobWhere,
      _count: { _all: true },
    }),
    prisma.jobApplication.groupBy({
      by: ['status'],
      where: applicationWhere,
      _count: { _all: true },
    }),
    prisma.industry.findMany({
      where: { status: CatalogStatus.ACTIVE },
      select: { name: true },
      orderBy: [{ displayOrder: 'asc' }, { name: 'asc' }],
      take: 100,
    }),
    prisma.job.groupBy({
      by: ['industry'],
      where: { industry: { not: '' } },
      orderBy: { industry: 'asc' },
      _count: { _all: true },
      take: 100,
    }),
    prisma.employerRequirement.groupBy({
      by: ['industry'],
      where: { industry: { not: '' } },
      orderBy: { industry: 'asc' },
      _count: { _all: true },
      take: 100,
    }),
    prisma.job.groupBy({
      by: ['city'],
      where: { city: { not: '' } },
      orderBy: { city: 'asc' },
      _count: { _all: true },
      take: 100,
    }),
    prisma.candidateProfile.groupBy({
      by: ['currentLocation'],
      where: { currentLocation: { not: '' } },
      orderBy: { currentLocation: 'asc' },
      _count: { _all: true },
      take: 100,
    }),
    getTimeSeries(
      '"candidate_profiles" AS cp LEFT JOIN "candidate_settings" AS cs ON cs."candidateProfileId" = cp.id',
      'cp."createdAt"',
      dateRange,
      bucket,
      candidateTrendFilters,
    ),
    getTimeSeries(
      '"employer_profiles" AS ep',
      'ep."createdAt"',
      dateRange,
      bucket,
      employerTrendFilters,
    ),
    getTimeSeries(
      '"employer_requirements" AS er',
      'er."submittedAt"',
      dateRange,
      bucket,
      requirementTrendFilters,
    ),
    getTimeSeries(
      '"contact_enquiries" AS ce',
      'ce."submittedAt"',
      dateRange,
      bucket,
    ),
  ])

  const industries = new Set([
    ...activeIndustries.map(({ name }) => name),
    ...jobIndustryOptions.map(({ industry }) => industry),
    ...requirementIndustryOptions.map(({ industry }) => industry),
  ])
  const locations = new Set([
    ...jobLocationOptions.map(({ city }) => city),
    ...candidateLocationOptions.map(({ currentLocation }) => currentLocation),
  ])
  const jobsByIndustry = industryGroups
    .map(({ industry, _count }) => ({
      label: industry,
      count: _count._all,
    }))
    .sort((left, right) => right.count - left.count || left.label.localeCompare(right.label))
    .slice(0, 10)

  const applicationsByStatus = applicationStatusGroups
    .map(({ status, _count }) => ({
      label: status
        .split('_')
        .map((part) => part[0] + part.slice(1).toLowerCase())
        .join(' '),
      count: _count._all,
    }))
    .sort((left, right) => right.count - left.count || left.label.localeCompare(right.label))

  return {
    summary: {
      totalCandidates,
      totalEmployers,
      totalJobs,
      totalApplications,
      totalRequirements,
      totalEnquiries,
    },
    charts: {
      jobsByIndustry,
      applicationsByStatus,
      candidateRegistrations,
      employerRegistrations,
      requirementSubmissions,
      enquirySubmissions,
    },
    filterOptions: {
      industries: Array.from(industries).sort((left, right) =>
        left.localeCompare(right),
      ),
      locations: Array.from(locations).sort((left, right) =>
        left.localeCompare(right),
      ),
    },
  }
}
