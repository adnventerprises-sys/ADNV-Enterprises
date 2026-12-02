import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ClipboardList,
  Factory,
  GraduationCap,
  Handshake,
  Search,
  UserCheck,
  Users,
  Wallet,
} from 'lucide-react'
import servicesTeamImg from '../../assets/services-team.jpg'
import { Badge, Button, Card, Container, SectionHeading } from '../../components/ui'

const DETAILED_SERVICES = [
  {
    id: 'permanent-recruitment',
    title: 'Permanent Recruitment',
    description:
      'Help employers identify and connect with candidates for full-time employment opportunities.',
    icon: Users,
    useAccent: false,
    features: [
      'Job requirement understanding',
      'Candidate sourcing',
      'Initial candidate screening',
      'Interview coordination',
    ],
  },
  {
    id: 'contract-staffing',
    title: 'Contract Staffing',
    description:
      'Support organizations that require employees for specific projects or defined employment periods.',
    icon: UserCheck,
    useAccent: true,
    features: [
      'Contract hiring coordination',
      'Candidate sourcing',
      'Workforce requirement support',
      'Joining coordination',
    ],
  },
  {
    id: 'payroll-staffing',
    title: 'Payroll Staffing',
    description:
      'Provide staffing coordination support for organizations that engage employees through payroll arrangements.',
    icon: Wallet,
    useAccent: false,
    features: [
      'Staffing requirement coordination',
      'Candidate documentation coordination',
      'Joining support',
      'Payroll-related coordination as agreed with the employer',
    ],
  },
  {
    id: 'manpower-outsourcing',
    title: 'Manpower Outsourcing',
    description:
      'Support businesses that require workforce sourcing and manpower coordination for operational activities.',
    icon: Building2,
    useAccent: true,
    features: [
      'Workforce requirement understanding',
      'Candidate sourcing',
      'Manpower coordination',
      'Deployment support as agreed',
    ],
  },
  {
    id: 'apprentice-recruitment',
    title: 'Apprentice Recruitment',
    description:
      'Support recruitment for apprenticeship opportunities, including applicable NAPS-linked openings.',
    icon: GraduationCap,
    useAccent: false,
    features: [
      'ITI and diploma candidate sourcing',
      'Apprentice opportunity coordination',
      'Candidate documentation support',
      'Joining coordination',
    ],
  },
  {
    id: 'industry-specific-recruitment',
    title: 'Industry-Specific Recruitment',
    description:
      'Support recruitment requirements across different sectors.',
    icon: Factory,
    useAccent: true,
    features: [
      'Pharmaceutical',
      'Chemical',
      'Manufacturing',
      'BPO',
      'HR and corporate roles',
    ],
  },
] as const

const PROCESS_STEPS = [
  {
    step: '01',
    title: 'Requirement Collection',
    description: 'Understanding role specifications, skills, and hiring timelines.',
    icon: ClipboardList,
  },
  {
    step: '02',
    title: 'Candidate Sourcing',
    description: 'Identifying relevant candidates aligned with the position.',
    icon: Search,
  },
  {
    step: '03',
    title: 'Initial Screening',
    description: 'Reviewing candidate profiles and basic eligibility.',
    icon: UserCheck,
  },
  {
    step: '04',
    title: 'Interview Coordination',
    description: 'Scheduling and coordinating interviews with the hiring team.',
    icon: Users,
  },
  {
    step: '05',
    title: 'Hiring and Joining Support',
    description: 'Supporting communication through selection and joining.',
    icon: Handshake,
  },
] as const

export function Services() {
  return (
    <>
      {/* 1. Services Hero */}
      <section className="bg-gradient-to-br from-light-blue/70 via-surface to-background bg-grid-pattern py-12 sm:py-16 lg:py-20">
        <Container>
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <Badge variant="primary" className="mb-4 uppercase tracking-wider">
                OUR RECRUITMENT SERVICES
              </Badge>
              <h1 className="text-3xl font-bold tracking-tight text-primary sm:text-4xl lg:text-5xl lg:leading-[1.15]">
                Recruitment Solutions That Connect Talent with{' '}
                <span className="text-secondary">Business Needs</span>
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-text-secondary sm:text-lg">
                ADNV Enterprises supports organizations with recruitment, staffing, and
                manpower coordination across multiple industries. Explore our services to
                understand how we can support your hiring requirements.
              </p>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link to="/jobs" className="w-full sm:w-auto">
                  <Button variant="primary" size="lg" className="w-full sm:w-auto">
                    Find Jobs
                  </Button>
                </Link>
                <Link to="/employers" className="w-full sm:w-auto">
                  <Button variant="outline" size="lg" className="w-full sm:w-auto">
                    Hire Talent
                  </Button>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-border bg-background shadow-md">
                <img
                  src={servicesTeamImg}
                  alt="ADNV Enterprises recruitment and staffing services"
                  className="aspect-16/10 w-full object-cover lg:aspect-4/3"
                />
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* 2. Six Detailed Service Sections */}
      {DETAILED_SERVICES.map(
        ({ id, title, description, icon: Icon, useAccent, features }, index) => {
          const isEven = index % 2 === 0
          return (
            <section
              key={id}
              id={id}
              className={`${isEven ? 'bg-background' : 'bg-surface'} py-12 sm:py-16`}
            >
              <Container>
                <Card
                  hoverable={false}
                  className="grid grid-cols-1 items-center gap-8 p-6 sm:p-8 lg:grid-cols-12"
                >
                  <div className="lg:col-span-7">
                    <div className="flex items-center gap-3">
                      <span
                        className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
                          useAccent
                            ? 'bg-accent/15 text-accent'
                            : 'bg-primary/10 text-primary'
                        }`}
                      >
                        <Icon className="h-6 w-6" aria-hidden="true" />
                      </span>
                      <h2 className="text-xl font-bold text-primary sm:text-2xl">
                        {title}
                      </h2>
                    </div>

                    <p className="mt-4 text-base leading-relaxed text-text-secondary">
                      {description}
                    </p>

                    <div className="mt-6">
                      <Link to="/employers">
                        <Button variant="primary" size="md">
                          <span>Enquire Now</span>
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </Button>
                      </Link>
                    </div>
                  </div>

                  <div className="rounded-xl border border-border bg-background/60 p-5 lg:col-span-5">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-secondary">
                      Key Features
                    </h3>
                    <ul className="mt-3 space-y-2.5 text-sm text-text-dark">
                      {features.map((feature) => (
                        <li key={feature} className="flex items-start gap-2.5">
                          <CheckCircle2
                            className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                            aria-hidden="true"
                          />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </Card>
              </Container>
            </section>
          )
        }
      )}

      {/* 3. How Our Recruitment Process Works (5 Steps) */}
      <section className="bg-background py-14 sm:py-18 lg:py-20">
        <Container>
          <SectionHeading
            eyebrow="OUR PROCESS"
            title="How Our Recruitment Process Works"
            description="A structured five-step workflow supporting employers and candidates from requirement collection to joining."
          />

          <ol className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-5 lg:gap-4">
            {PROCESS_STEPS.map(({ step, title, description, icon: Icon }, index) => (
              <li
                key={step}
                className="relative flex flex-row items-start gap-4 rounded-xl border border-border bg-surface p-5 shadow-xs lg:flex-col lg:gap-3"
              >
                <div className="flex w-auto items-center gap-2 lg:w-full">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-white">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  {index < PROCESS_STEPS.length - 1 && (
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

      {/* 4. Employer CTA Section */}
      <section className="bg-primary py-14 text-white sm:py-16">
        <Container>
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Looking for the Right Talent for Your Organization?
            </h2>
            <p className="mt-3 text-base leading-relaxed text-white/80">
              Share your hiring requirements with ADNV Enterprises. Our team can
              coordinate with you to understand the positions and recruitment needs.
            </p>
            <div className="mt-7">
              <Link to="/employers">
                <Button variant="secondary" size="lg">
                  Submit Hiring Requirement
                </Button>
              </Link>
            </div>
          </div>
        </Container>
      </section>

      {/* 5. Candidate CTA Section */}
      <section className="bg-surface py-14 sm:py-16">
        <Container>
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-2xl font-bold tracking-tight text-primary sm:text-3xl">
              Searching for Your Next Career Opportunity?
            </h2>
            <p className="mt-3 text-base leading-relaxed text-text-secondary">
              Explore available job opportunities and identify roles that match your
              skills and interests.
            </p>
            <div className="mt-7">
              <Link to="/jobs">
                <Button variant="primary" size="lg">
                  Explore Jobs
                </Button>
              </Link>
            </div>
          </div>
        </Container>
      </section>
    </>
  )
}
