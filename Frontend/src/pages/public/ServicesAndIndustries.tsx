import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ClipboardList,
  Factory,
  GraduationCap,
  Handshake,
  Search,
  Sparkles,
  UserCheck,
  Users,
  Wallet,
} from 'lucide-react'
import apprenticeImg from '../../assets/services/apprentice-recruitment.jpg'
import industrySpecificImg from '../../assets/services/industry-specific-recruitment.jpg'
import manpowerImg from '../../assets/services/manpower-outsourcing.jpg'
import payrollImg from '../../assets/services/payroll-staffing.jpg'
import permanentImg from '../../assets/services/permanent-recruitment.jpg'
import contractImg from '../../assets/services-team.jpg'
import { Badge, Button, Card, Container, SectionHeading } from '../../components/ui'
import { CatalogState } from '../../components/catalog/CatalogState'
import { usePublicIndustries, usePublicServices } from '../../hooks/usePublicCatalog'
import { toIndustryCard, toServiceCard } from '../../utils/publicCatalog'

type ViewTab = 'all' | 'services' | 'industries'

interface DetailedService {
  id: string
  title: string
  tagline?: string
  description: string
  icon: typeof Users
  useAccent: boolean
  image: string
  imageAlt: string
  features: string[]
}

const DETAILED_SERVICES: DetailedService[] = [
  {
    id: 'permanent-recruitment',
    title: 'Permanent Recruitment',
    tagline: 'Long-Term Talent Acquisition',
    description:
      'Help employers identify and connect with vetted candidates for full-time, long-term employment opportunities across operational and corporate roles.',
    icon: Users,
    useAccent: false,
    image: permanentImg,
    imageAlt: 'Hiring managers interviewing a candidate in a modern corporate office',
    features: [
      'Job requirement understanding & role profiling',
      'Targeted candidate sourcing & headhunting',
      'Initial candidate screening & assessment',
      'Interview coordination & offer support',
    ],
  },
  {
    id: 'contract-staffing',
    title: 'Contract Staffing',
    tagline: 'Flexible Project Workforce',
    description:
      'Support organizations that require skilled employees for specific projects, seasonal peaks, or defined employment periods.',
    icon: UserCheck,
    useAccent: true,
    image: contractImg,
    imageAlt: 'Collaborative contract staffing team in a modern workspace',
    features: [
      'Contract hiring coordination',
      'Rapid candidate sourcing & mobilization',
      'Workforce requirement support',
      'Smooth onboarding & joining coordination',
    ],
  },
  {
    id: 'payroll-staffing',
    title: 'Payroll Staffing',
    tagline: 'Streamlined Workforce Administration',
    description:
      'Provide staffing coordination support for organizations that engage employees through structured payroll arrangements.',
    icon: Wallet,
    useAccent: false,
    image: payrollImg,
    imageAlt: 'HR and payroll specialist reviewing workforce analytics',
    features: [
      'Staffing requirement coordination',
      'Candidate documentation & compliance support',
      'Joining & attendance support',
      'Payroll-related coordination as agreed with the employer',
    ],
  },
  {
    id: 'manpower-outsourcing',
    title: 'Manpower Outsourcing',
    tagline: 'Scalable Operational Teams',
    description:
      'Support businesses that require dedicated workforce sourcing and manpower coordination for plant, warehouse, and operational activities.',
    icon: Building2,
    useAccent: true,
    image: manpowerImg,
    imageAlt: 'Skilled industrial workforce in a modern manufacturing facility',
    features: [
      'Workforce requirement understanding',
      'Bulk & skilled candidate sourcing',
      'On-site manpower coordination',
      'Deployment support as agreed',
    ],
  },
  {
    id: 'apprentice-recruitment',
    title: 'Apprentice Recruitment',
    tagline: 'NAPS & Technical Trainees',
    description:
      'Support recruitment for apprenticeship opportunities, including applicable NAPS-linked openings for ITI and diploma talent.',
    icon: GraduationCap,
    useAccent: false,
    image: apprenticeImg,
    imageAlt: 'Senior technician mentoring an apprentice at a precision engineering station',
    features: [
      'ITI and diploma candidate sourcing',
      'Apprentice opportunity coordination',
      'Candidate documentation support',
      'Structured joining & onboarding coordination',
    ],
  },
  {
    id: 'industry-specific-recruitment',
    title: 'Industry-Specific Recruitment',
    tagline: 'Domain-Aligned Hiring',
    description:
      'Deliver specialized recruitment support tailored to the compliance, technical, and operational needs of each sector.',
    icon: Factory,
    useAccent: true,
    image: industrySpecificImg,
    imageAlt: 'Corporate recruitment consultants reviewing sector-specific talent',
    features: [
      'Pharmaceutical & Life Sciences',
      'Chemical & Process Plants',
      'Manufacturing & Engineering',
      'BPO, HR & Corporate Functions',
    ],
  },
]

const PROCESS_STEPS = [
  {
    step: '01',
    title: 'Requirement Intake',
    description: 'We align on role specifications, shift/location needs, and compliance criteria.',
    icon: ClipboardList,
  },
  {
    step: '02',
    title: 'Targeted Sourcing',
    description: 'We tap into our verified candidate network across industrial and corporate hubs.',
    icon: Search,
  },
  {
    step: '03',
    title: 'Screening & Shortlist',
    description: 'Candidates are pre-screened for skills, availability, and role fit.',
    icon: UserCheck,
  },
  {
    step: '04',
    title: 'Interview & Onboarding',
    description: 'We coordinate interviews, documentation, and smooth joining.',
    icon: Handshake,
  },
] as const

function getHashTarget(hash: string): string {
  const target = hash.replace(/^#/, '')
  try {
    return decodeURIComponent(target)
  } catch {
    return target
  }
}

export function ServicesAndIndustries() {
  const location = useLocation()
  const [activeTab, setActiveTab] = useState<ViewTab>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const serviceResult = usePublicServices()
  const industryResult = usePublicIndustries()

  const detailedServices = useMemo(
    () =>
      serviceResult.items.map((record) => {
        const existingDetails = DETAILED_SERVICES.find(
          (service) => service.id === record.slug,
        )
        const card = toServiceCard(record)

        return {
          ...existingDetails,
          id: record.slug,
          title: record.name,
          description: record.fullDescription,
          icon: card.icon,
          useAccent: card.useAccent ?? false,
          image: card.image,
          imageAlt: card.imageAlt,
          features: existingDetails?.features ?? [],
        }
      }),
    [serviceResult.items],
  )

  const detailedIndustries = useMemo(
    () =>
      industryResult.items.map((record) => {
        const card = toIndustryCard(record)

        return {
          id: record.slug,
          name: record.name,
          querySlug: card.queryValue,
          description: record.description,
          roles: record.exampleRoles,
          image: card.image,
          imageAlt: card.imageAlt,
        }
      }),
    [industryResult.items],
  )

  const normalizedQuery = searchQuery.trim().toLowerCase()

  const filteredServices = useMemo(() => {
    if (!normalizedQuery) return detailedServices
    return detailedServices.filter(
      (s) =>
        s.title.toLowerCase().includes(normalizedQuery) ||
        s.description.toLowerCase().includes(normalizedQuery) ||
        s.features.some((f) => f.toLowerCase().includes(normalizedQuery)),
    )
  }, [detailedServices, normalizedQuery])

  const filteredIndustries = useMemo(() => {
    if (!normalizedQuery) return detailedIndustries
    return detailedIndustries.filter(
      (ind) =>
        ind.name.toLowerCase().includes(normalizedQuery) ||
        ind.description.toLowerCase().includes(normalizedQuery) ||
        ind.roles.some((r) => r.toLowerCase().includes(normalizedQuery)),
    )
  }, [detailedIndustries, normalizedQuery])

  const showServices = activeTab === 'all' || activeTab === 'services'
  const showIndustries = activeTab === 'all' || activeTab === 'industries'

  useEffect(() => {
    const path = location.pathname.toLowerCase()
    const hashId = getHashTarget(location.hash)

    if (path.startsWith('/industries')) {
      setActiveTab('industries')
    } else if (path.startsWith('/services/') && path !== '/services-industries') {
      setActiveTab('services')
    } else if (
      hashId === 'industries-section' ||
      detailedIndustries.some(({ id }) => id === hashId)
    ) {
      setActiveTab('industries')
    } else if (
      hashId === 'services-section' ||
      detailedServices.some(({ id }) => id === hashId)
    ) {
      setActiveTab('services')
    }

    const targetId =
      hashId ||
      (path.startsWith('/services/') ? path.replace('/services/', '') : '') ||
      (path.startsWith('/industries/') ? path.replace('/industries/', '') : '')

    if (targetId) setSearchQuery('')
  }, [
    detailedIndustries,
    detailedServices,
    location.hash,
    location.pathname,
  ])

  useEffect(() => {
    const path = location.pathname.toLowerCase()
    const targetId =
      getHashTarget(location.hash) ||
      (path.startsWith('/services/') ? path.replace('/services/', '') : '') ||
      (path.startsWith('/industries/') ? path.replace('/industries/', '') : '')

    if (!targetId) return

    const timer = window.setTimeout(() => {
      document
        .getElementById(encodeURIComponent(targetId))
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }, 120)
    return () => window.clearTimeout(timer)
  }, [
    activeTab,
    detailedIndustries,
    detailedServices,
    location.hash,
    location.pathname,
    searchQuery,
  ])

  return (
    <div className="bg-background">
      {/* Hero Banner */}
      <section className="relative overflow-hidden border-b border-border bg-primary py-16 text-white sm:py-20">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(39,136,216,0.28),transparent_55%)]" />
        <Container className="relative z-10">
          <div className="max-w-3xl">
            <Badge className="mb-4 bg-accent text-primary">
              Workforce Solutions &amp; Sector Expertise
            </Badge>
            <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
              Recruitment Services &amp; Industries We Serve
            </h1>
            <p className="mt-4 text-base leading-relaxed text-white/80 sm:text-lg">
              End-to-end staffing, permanent hiring, and apprentice recruitment tailored for
              pharmaceutical, chemical, manufacturing, BPO, and corporate organizations.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/employers">
                <Button variant="primary" size="lg" className="bg-accent text-primary hover:bg-accent/90">
                  Post a Hiring Requirement
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </Link>
              <Link to="/jobs">
                <Button
                  variant="outline"
                  size="lg"
                  className="border-white/30 bg-white/10 text-white hover:bg-white/20"
                >
                  Explore Open Jobs
                </Button>
              </Link>
            </div>
          </div>
        </Container>
      </section>

      {/* Sticky Filter & Navigation Bar */}
      <div className="sticky top-16 z-30 border-b border-border bg-surface/95 backdrop-blur-xs">
        <Container className="py-3.5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            {/* Tabs */}
            <div className="inline-flex rounded-xl bg-background p-1 border border-border self-start">
              {(
                [
                  { id: 'all', label: 'All Solutions' },
                  { id: 'services', label: `Services (${filteredServices.length})` },
                  { id: 'industries', label: `Industries (${filteredIndustries.length})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`rounded-lg px-3.5 py-1.5 text-sm font-semibold transition-all duration-200 ${
                    activeTab === tab.id
                      ? 'bg-primary text-white shadow-xs'
                      : 'text-text-secondary hover:text-primary'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Live Search */}
            <div className="relative w-full sm:w-72">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter services, industries, or roles..."
                className="w-full rounded-xl border border-border bg-background py-2 pl-9 pr-3 text-sm text-text-dark placeholder:text-text-secondary/70 focus:border-secondary focus:bg-surface focus:outline-none focus:ring-2 focus:ring-secondary/20"
              />
            </div>
          </div>
        </Container>
      </div>

      {/* Services Section */}
      {showServices && (
        <section id="services-section" className="py-14 sm:py-16">
          <Container>
            <SectionHeading
              eyebrow="Our Services"
              title="Comprehensive Recruitment & Staffing"
              description="Structured hiring models designed for speed, compliance, and long-term workforce retention."
            />

            {serviceResult.isLoading || serviceResult.error || filteredServices.length === 0 ? (
              <div className="mt-8">
                <CatalogState
                  isLoading={serviceResult.isLoading}
                  error={serviceResult.error}
                  emptyMessage={
                    serviceResult.items.length === 0
                      ? 'No active services are available right now.'
                      : `No services match "${searchQuery}". Try clearing the filter.`
                  }
                />
              </div>
            ) : (
              <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {filteredServices.map((service) => {
                  const Icon = service.icon
                  return (
                    <Card
                      key={service.id}
                      id={encodeURIComponent(service.id)}
                      className="group flex h-full flex-col overflow-hidden p-0 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
                    >
                      {/* Realistic Service Image */}
                      <div className="relative aspect-16/10 w-full overflow-hidden bg-primary/5">
                        <img
                          src={service.image}
                          alt={service.imageAlt}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-primary/60 via-transparent to-transparent" />
                        <div
                          className={`absolute bottom-3 left-3 inline-flex h-10 w-10 items-center justify-center rounded-xl shadow-sm backdrop-blur-xs ${
                            service.useAccent
                              ? 'bg-accent text-primary'
                              : 'bg-surface/95 text-primary'
                          }`}
                        >
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </div>
                        <span className="absolute bottom-3 right-3 rounded-full bg-surface/90 px-2.5 py-1 text-[11px] font-semibold text-primary backdrop-blur-xs">
                          {service.tagline ?? 'Recruitment Service'}
                        </span>
                      </div>

                      {/* Card Content */}
                      <div className="flex flex-1 flex-col justify-between p-6">
                        <div>
                          <h3 className="text-lg font-bold text-primary">
                            {service.title}
                          </h3>
                          <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                            {service.description}
                          </p>

                          {service.features.length > 0 && (
                            <ul className="mt-4 space-y-2 border-t border-border pt-4">
                              {service.features.map((feature) => (
                                <li
                                  key={feature}
                                  className="flex items-start gap-2 text-xs text-text-dark sm:text-sm"
                                >
                                  <CheckCircle2
                                    className="mt-0.5 h-4 w-4 shrink-0 text-secondary"
                                    aria-hidden="true"
                                  />
                                  <span>{feature}</span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>

                        <div className="mt-6 pt-2">
                          <Link
                            to="/employers"
                            className="inline-flex items-center gap-1.5 text-sm font-semibold text-secondary transition-colors hover:text-primary"
                          >
                            <span>Request This Service</span>
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                          </Link>
                        </div>
                      </div>
                    </Card>
                  )
                })}
              </div>
            )}
          </Container>
        </section>
      )}

      {/* Industries Section */}
      {showIndustries && (
        <section
          id="industries-section"
          className="border-t border-border bg-surface py-14 sm:py-16"
        >
          <Container>
            <SectionHeading
              eyebrow="Industries We Serve"
              title="Sector-Specific Talent Solutions"
              description="Domain-aligned recruitment across regulated manufacturing, process plants, BPO, and corporate functions."
            />

            {industryResult.isLoading || industryResult.error || filteredIndustries.length === 0 ? (
              <div className="mt-8">
                <CatalogState
                  isLoading={industryResult.isLoading}
                  error={industryResult.error}
                  emptyMessage={
                    industryResult.items.length === 0
                      ? 'No active industries are available right now.'
                      : `No industries match "${searchQuery}". Try clearing the filter.`
                  }
                />
              </div>
            ) : (
              <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {filteredIndustries.map((industry) => (
                  <Card
                    key={industry.id}
                    id={encodeURIComponent(industry.id)}
                    className="group flex h-full flex-col overflow-hidden p-0 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
                  >
                    <div className="relative aspect-16/10 w-full overflow-hidden bg-background">
                      <img
                        src={industry.image}
                        alt={industry.imageAlt}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-primary/55 via-transparent to-transparent" />
                      <span className="absolute bottom-3 left-4 text-base font-bold text-white drop-shadow-xs">
                        {industry.name}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-6">
                      <div>
                        <p className="text-sm leading-relaxed text-text-secondary">
                          {industry.description}
                        </p>

                        {industry.roles.length > 0 && (
                          <div className="mt-4 border-t border-border pt-4">
                            <p className="text-xs font-semibold uppercase tracking-wider text-secondary">
                              Key Roles
                            </p>
                            <div className="mt-2.5 flex flex-wrap gap-1.5">
                              {industry.roles.map((role) => (
                                <span
                                  key={role}
                                  className="rounded-md bg-light-blue px-2.5 py-1 text-xs font-medium text-primary"
                                >
                                  {role}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="mt-6 pt-2">
                        <Link
                          to={`/jobs?industry=${encodeURIComponent(industry.querySlug)}`}
                          className="inline-flex items-center gap-1.5 text-sm font-semibold text-secondary transition-colors hover:text-primary"
                        >
                          <span>Explore {industry.name} Jobs</span>
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </Container>
        </section>
      )}

      {/* Recruitment Process */}
      <section className="border-t border-border bg-background py-14 sm:py-16">
        <Container>
          <SectionHeading
            eyebrow="How We Work"
            title="Our 4-Step Recruitment Workflow"
            description="A transparent, structured process from requirement intake to candidate onboarding."
            align="center"
          />

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {PROCESS_STEPS.map((item) => {
              const Icon = item.icon
              return (
                <Card key={item.step} className="relative flex flex-col p-6">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-light-blue text-secondary">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="text-2xl font-extrabold text-primary/15">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-bold text-primary">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                    {item.description}
                  </p>
                </Card>
              )
            })}
          </div>
        </Container>
      </section>

      {/* Bottom CTA */}
      <section className="border-t border-border bg-primary py-14 text-white">
        <Container>
          <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-white/5 p-8 ring-1 ring-white/10 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-accent">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>Ready to Hire or Get Hired?</span>
              </div>
              <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
                Partner with ADNV Enterprises for Your Workforce Needs
              </h2>
              <p className="mt-2 text-sm text-white/80 sm:text-base">
                Whether you are scaling a manufacturing plant or looking for your next career
                step, our team is ready to assist.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to="/contact">
                <Button variant="primary" size="lg" className="bg-accent text-primary hover:bg-accent/90">
                  Contact Our Team
                </Button>
              </Link>
              <Link to="/jobs">
                <Button
                  variant="outline"
                  size="lg"
                  className="border-white/30 bg-white/10 text-white hover:bg-white/20"
                >
                  Browse Jobs
                </Button>
              </Link>
            </div>
          </div>
        </Container>
      </section>
    </div>
  )
}
