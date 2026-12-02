import { Link } from 'react-router-dom'
import { ArrowRight, ClipboardList, Handshake, Search, Users } from 'lucide-react'
import heroRecruitmentImg from '../../assets/hero-recruitment.jpg'
import { HiringRequirementForm } from '../../components/employers/HiringRequirementForm'
import { ServiceCard } from '../../components/services/ServiceCard'
import { CatalogState } from '../../components/catalog/CatalogState'
import { Badge, Button, Card, Container, SectionHeading } from '../../components/ui'
import { usePublicIndustries, usePublicServices } from '../../hooks/usePublicCatalog'
import { toIndustryCard, toServiceCard } from '../../utils/publicCatalog'

const HIRING_PROCESS = [
  {
    step: '01',
    title: 'Share Your Requirement',
    description: 'Submit your role details, qualifications, and staffing needs.',
    icon: ClipboardList,
  },
  {
    step: '02',
    title: 'Requirement Understanding',
    description: 'We align on job specifications, location, and hiring timelines.',
    icon: Users,
  },
  {
    step: '03',
    title: 'Candidate Sourcing and Screening',
    description: 'Relevant candidates are sourced and screened against your criteria.',
    icon: Search,
  },
  {
    step: '04',
    title: 'Interview and Hiring Coordination',
    description: 'We coordinate interviews and communication through the hiring stage.',
    icon: Handshake,
  },
] as const

export function Employers() {
  const servicesResult = usePublicServices()
  const industriesResult = usePublicIndustries()
  const services = servicesResult.items.map(toServiceCard)
  const industries = industriesResult.items.map(toIndustryCard)

  const scrollToForm = () => {
    const el = document.getElementById('hiring-requirement-form')
    el?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <>
      {/* 1. Employers Hero */}
      <section className="bg-gradient-to-br from-light-blue/70 via-surface to-background bg-grid-pattern py-12 sm:py-16 lg:py-20">
        <Container>
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <Badge variant="primary" className="mb-4 uppercase tracking-wider">
                EMPLOYER SOLUTIONS
              </Badge>
              <h1 className="text-3xl font-bold tracking-tight text-primary sm:text-4xl lg:text-5xl lg:leading-[1.15]">
                Find the Right Talent for{' '}
                <span className="text-secondary">Your Business</span>
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-text-secondary sm:text-lg">
                ADNV Enterprises supports organizations with recruitment, staffing, and
                manpower coordination across pharmaceutical, chemical, manufacturing, BPO,
                HR, and corporate sectors.
              </p>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Button
                  type="button"
                  variant="primary"
                  size="lg"
                  onClick={scrollToForm}
                  className="w-full sm:w-auto"
                >
                  Submit Hiring Requirement
                </Button>
                <Link to="/services" className="w-full sm:w-auto">
                  <Button variant="outline" size="lg" className="w-full sm:w-auto">
                    Explore Our Services
                  </Button>
                </Link>
                <Link
                  to="/login?account=employer"
                  className="w-full sm:w-auto"
                >
                  <Button variant="outline" size="lg" className="w-full sm:w-auto">
                    Employer Login
                  </Button>
                </Link>
                <Link
                  to="/register?account=employer"
                  className="w-full sm:w-auto"
                >
                  <Button variant="secondary" size="lg" className="w-full sm:w-auto">
                    Create Employer Account
                  </Button>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-border bg-background shadow-md">
                <img
                  src={heroRecruitmentImg}
                  alt="Corporate recruitment solutions for employers"
                  className="aspect-16/10 w-full object-cover lg:aspect-4/3"
                />
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* 2. Employer Services */}
      <section className="bg-background py-14 sm:py-18 lg:py-20">
        <Container>
          <SectionHeading
            eyebrow="OUR SERVICES"
            title="Recruitment & Staffing Solutions"
            description="Flexible recruitment and staffing coordination designed to support your organization's workforce needs."
          />

          {services.length === 0 ? (
            <div className="mt-10">
              <CatalogState
                isLoading={servicesResult.isLoading}
                error={servicesResult.error}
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

      {/* 3. Industries We Support */}
      <section className="bg-surface py-14 sm:py-18 lg:py-20">
        <Container>
          <SectionHeading
            eyebrow="SECTORS"
            title="Industries We Support"
            description="Supporting hiring requirements across industrial, manufacturing, and corporate sectors."
          />

          {industries.length === 0 ? (
            <div className="mt-10">
              <CatalogState
                isLoading={industriesResult.isLoading}
                error={industriesResult.error}
                emptyMessage="No active industries are available right now."
              />
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
              {industries.map((industry) => (
                <Card key={industry.id} className="flex flex-col justify-between bg-background/60 p-5">
                  <div>
                    <h3 className="text-base font-bold text-primary">{industry.name}</h3>
                    <p className="mt-2 text-xs leading-relaxed text-text-secondary">
                      {industry.description}
                    </p>
                  </div>
                  <div className="mt-4 pt-2">
                    <Link
                      to={`/jobs?industry=${encodeURIComponent(industry.queryValue)}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-secondary hover:text-primary"
                    >
                      <span>View Roles</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </Container>
      </section>

      {/* 4. Hiring Process */}
      <section className="bg-background py-14 sm:py-18 lg:py-20">
        <Container>
          <SectionHeading
            eyebrow="HIRING WORKFLOW"
            title="Our 4-Step Hiring Process"
            description="A structured approach to understanding your requirements and coordinating candidate interviews."
          />

          <ol className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-4 lg:gap-5">
            {HIRING_PROCESS.map(({ step, title, description, icon: Icon }, index) => (
              <li
                key={step}
                className="relative flex flex-row items-start gap-4 rounded-xl border border-border bg-surface p-6 shadow-xs lg:flex-col lg:gap-4"
              >
                <div className="flex w-auto items-center gap-3 lg:w-full">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-white">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  {index < HIRING_PROCESS.length - 1 && (
                    <div
                      aria-hidden="true"
                      className="hidden flex-1 items-center lg:flex"
                    >
                      <span className="h-px w-full bg-border" />
                      <ArrowRight className="ml-1 h-4 w-4 shrink-0 text-secondary" />
                    </div>
                  )}
                </div>

                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-secondary">
                    Step {step}
                  </span>
                  <h3 className="mt-1 text-base font-bold text-primary">{title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-text-secondary">
                    {description}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* 5. Hiring Requirement Form */}
      <section id="hiring-requirement-form" className="bg-surface py-14 sm:py-18 lg:py-20">
        <Container>
          <div className="mx-auto max-w-4xl">
            <SectionHeading
              eyebrow="EMPLOYER ENQUIRY"
              title="Submit Your Hiring Requirement"
              description="Share your open positions and workforce requirements with the ADNV recruitment team."
            />

            <div className="mt-8">
              <HiringRequirementForm />
            </div>
          </div>
        </Container>
      </section>
    </>
  )
}
