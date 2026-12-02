import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Compass,
  Eye,
  Handshake,
  Search,
  Target,
  Users,
} from 'lucide-react'
import heroRecruitmentImg from '../../assets/hero-recruitment.jpg'
import corporateImg from '../../assets/industries/corporate.jpg'
import { ServiceCard } from '../../components/services/ServiceCard'
import { CatalogState } from '../../components/catalog/CatalogState'
import { Badge, Button, Card, Container, SectionHeading } from '../../components/ui'
import { usePublicServices } from '../../hooks/usePublicCatalog'
import { toServiceCard } from '../../utils/publicCatalog'

const ABOUT_PROCESS_STEPS = [
  {
    step: '01',
    title: 'Requirement Understanding',
    description:
      'Understanding the role specifications, required skills, and organizational hiring needs.',
    icon: ClipboardList,
  },
  {
    step: '02',
    title: 'Candidate Sourcing',
    description:
      'Identifying and reaching out to suitable candidates aligned with the role requirements.',
    icon: Search,
  },
  {
    step: '03',
    title: 'Screening and Interview Coordination',
    description:
      'Reviewing candidate profiles and coordinating interview schedules between candidates and employers.',
    icon: Users,
  },
  {
    step: '04',
    title: 'Hiring Process Support',
    description:
      'Supporting clear communication and follow-ups through the selection and onboarding stages.',
    icon: Handshake,
  },
] as const

export function About() {
  const { items, isLoading, error } = usePublicServices()
  const services = items.map(toServiceCard)

  return (
    <>
      {/* 1. About Page Hero */}
      <section className="bg-gradient-to-br from-light-blue/70 via-surface to-background bg-grid-pattern py-12 sm:py-16 lg:py-20">
        <Container>
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <Badge variant="primary" className="mb-4 uppercase tracking-wider">
                ABOUT ADNV ENTERPRISES
              </Badge>
              <h1 className="text-3xl font-bold tracking-tight text-primary sm:text-4xl lg:text-5xl lg:leading-[1.15]">
                Connecting People, Opportunities and{' '}
                <span className="text-secondary">Businesses</span>
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-text-secondary sm:text-lg">
                ADNV Enterprises is a recruitment and placement agency based in
                Kukatpally, Hyderabad. We focus on connecting job seekers with suitable
                career opportunities and helping organizations meet their recruitment and
                manpower requirements.
              </p>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link to="/jobs" className="w-full sm:w-auto">
                  <Button variant="primary" size="lg" className="w-full sm:w-auto">
                    Explore Jobs
                  </Button>
                </Link>
                <Link to="/contact" className="w-full sm:w-auto">
                  <Button variant="outline" size="lg" className="w-full sm:w-auto">
                    Contact Us
                  </Button>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-border bg-background shadow-md">
                <img
                  src={heroRecruitmentImg}
                  alt="ADNV Enterprises recruitment consultation"
                  className="aspect-16/10 w-full object-cover lg:aspect-4/3"
                />
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* 2. Company Overview */}
      <section className="bg-background py-14 sm:py-18 lg:py-20">
        <Container>
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="order-2 lg:order-1 lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
                <img
                  src={corporateImg}
                  alt="Corporate office environment"
                  className="aspect-16/10 w-full object-cover lg:aspect-4/3"
                />
              </div>
            </div>

            <div className="order-1 lg:order-2 lg:col-span-7">
              <SectionHeading
                eyebrow="COMPANY OVERVIEW"
                title="Who We Are"
              />
              <div className="mt-5 space-y-4 text-base leading-relaxed text-text-secondary">
                <p>
                  ADNV Enterprises works as a recruitment and placement partner,
                  supporting candidates and employers across different industry sectors.
                </p>
                <p>
                  Our recruitment focus includes pharmaceutical, chemical, manufacturing,
                  BPO, HR, and other corporate roles.
                </p>
                <p>
                  We aim to make the recruitment process organized through requirement
                  understanding, candidate sourcing, screening coordination, and interview
                  support.
                </p>
              </div>

              <div className="mt-6 flex flex-wrap gap-4 text-sm font-medium text-text-dark">
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-accent" aria-hidden="true" />
                  Kukatpally, Hyderabad
                </span>
                <span className="inline-flex items-center gap-2">
                  <Compass className="h-4 w-4 text-secondary" aria-hidden="true" />
                  Candidate &amp; Employer Support
                </span>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* 3. Mission and Vision */}
      <section className="bg-surface py-14 sm:py-18 lg:py-20">
        <Container>
          <SectionHeading
            eyebrow="OUR PURPOSE"
            title="Mission & Vision"
            align="center"
          />

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
            <Card className="bg-background/60">
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Target className="h-6 w-6" aria-hidden="true" />
              </div>
              <h3 className="text-xl font-bold text-primary">Our Mission</h3>
              <p className="mt-3 text-base leading-relaxed text-text-secondary">
                To support job seekers in accessing suitable employment opportunities
                while helping organizations connect with relevant talent.
              </p>
            </Card>

            <Card className="bg-background/60">
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-accent/15 text-accent">
                <Eye className="h-6 w-6" aria-hidden="true" />
              </div>
              <h3 className="text-xl font-bold text-primary">Our Vision</h3>
              <p className="mt-3 text-base leading-relaxed text-text-secondary">
                To become a trusted recruitment partner by supporting meaningful career
                opportunities and effective workforce connections.
              </p>
            </Card>
          </div>
        </Container>
      </section>

      {/* 4. Our Recruitment Services */}
      <section className="bg-background py-14 sm:py-18 lg:py-20">
        <Container>
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <SectionHeading
              eyebrow="WHAT WE DO"
              title="Our Recruitment Services"
              description="Comprehensive recruitment and staffing coordination tailored to organizational and candidate needs."
            />
            <Link to="/services" className="shrink-0">
              <Button variant="outline" size="md">
                <span>View All Services</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
          </div>

          {services.length === 0 ? (
            <div className="mt-10">
              <CatalogState
                isLoading={isLoading}
                error={error}
                emptyMessage="No active services are available right now."
              />
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {services.map((service) => (
                <ServiceCard key={service.id} service={service} />
              ))}
            </div>
          )}
        </Container>
      </section>

      {/* 5. Our Recruitment Process - Circular Motion View */}
      <section className="bg-surface py-14 sm:py-18 lg:py-24">
        <Container>
          <SectionHeading
            eyebrow="HOW WE WORK"
            title="Our Recruitment Process"
            description="A continuous, circular four-step approach supporting both candidates and hiring teams."
            align="center"
          />

          {/* Desktop Circular Orbit View */}
          <div className="relative mx-auto mt-14 hidden h-[520px] max-w-4xl items-center justify-center lg:flex">
            {/* Outer Rotating Dashed Ring */}
            <div
              aria-hidden="true"
              className="absolute h-[370px] w-[370px] animate-[spin_30s_linear_infinite] rounded-full border-2 border-dashed border-secondary/35"
            />
            {/* Inner Subtle Ring */}
            <div
              aria-hidden="true"
              className="absolute h-[260px] w-[260px] rounded-full border border-primary/10 bg-light-blue/30"
            />

            {/* Center Hub */}
            <div className="relative z-10 flex h-44 w-44 flex-col items-center justify-center rounded-full bg-primary p-5 text-center text-white shadow-xl ring-8 ring-surface">
              <span className="text-[11px] font-semibold uppercase tracking-widest text-accent">
                ADNV Cycle
              </span>
              <span className="mt-1 text-base font-bold leading-snug">
                Continuous Talent Loop
              </span>
            </div>

            {/* 4 Orbital Step Cards */}
            {ABOUT_PROCESS_STEPS.map(({ step, title, description, icon: Icon }, index) => {
              const positionClasses = [
                '-top-2 left-1/2 -translate-x-1/2',
                'right-0 top-1/2 -translate-y-1/2',
                '-bottom-2 left-1/2 -translate-x-1/2',
                'left-0 top-1/2 -translate-y-1/2',
              ][index]

              return (
                <div
                  key={step}
                  className={`absolute z-20 w-64 rounded-2xl border border-border bg-surface p-4 shadow-md transition-all duration-300 hover:-translate-y-1 hover:border-secondary hover:shadow-lg ${positionClasses}`}
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-white">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-accent">
                        Step {step}
                      </span>
                      <h3 className="text-sm font-bold text-primary">{title}</h3>
                    </div>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-text-secondary">
                    {description}
                  </p>
                </div>
              )
            })}
          </div>

          {/* Mobile / Tablet Fallback */}
          <ol className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:hidden">
            {ABOUT_PROCESS_STEPS.map(({ step, title, description, icon: Icon }) => (
              <li
                key={step}
                className="flex items-start gap-4 rounded-2xl border border-border bg-background p-5 shadow-xs"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-white">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-accent">
                    Step {step}
                  </span>
                  <h3 className="mt-0.5 text-base font-bold text-primary">{title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-text-secondary">
                    {description}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* 7. Final CTA Section */}
      <section className="bg-primary py-14 text-white sm:py-18">
        <Container>
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Looking for the Right Opportunity or the Right Talent?
            </h2>
            <p className="mt-3 text-base leading-relaxed text-white/80">
              Whether you are searching for your next career opportunity or looking for
              recruitment support, connect with ADNV Enterprises.
            </p>
            <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link to="/jobs" className="w-full sm:w-auto">
                <Button variant="secondary" size="lg" className="w-full sm:w-auto">
                  Find Jobs
                </Button>
              </Link>
              <Link to="/employers" className="w-full sm:w-auto">
                <Button
                  variant="outline"
                  size="lg"
                  className="w-full border-white/30 bg-transparent text-white hover:border-white hover:bg-white/10 hover:text-white sm:w-auto"
                >
                  Hire Talent
                </Button>
              </Link>
            </div>
          </div>
        </Container>
      </section>
    </>
  )
}
