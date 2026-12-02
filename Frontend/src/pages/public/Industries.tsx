import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Briefcase,
  Building2,
  GraduationCap,
  Users,
} from 'lucide-react'
import bpoImg from '../../assets/industries/bpo.jpg'
import chemicalImg from '../../assets/industries/chemical.jpg'
import corporateImg from '../../assets/industries/corporate.jpg'
import manufacturingImg from '../../assets/industries/manufacturing.jpg'
import pharmaImg from '../../assets/industries/pharma.jpg'
import { Badge, Button, Card, Container, SectionHeading } from '../../components/ui'

const DETAILED_INDUSTRIES = [
  {
    id: 'pharmaceutical',
    name: 'Pharmaceutical',
    querySlug: 'pharmaceutical',
    description:
      'Support recruitment for pharmaceutical manufacturing and related operational positions.',
    roles: [
      'Production Operator',
      'Packing Operator',
      'Apprentice Trainee',
      'Quality Assistant',
      'Manufacturing Associate',
    ],
    image: pharmaImg,
    imageAlt: 'Pharmaceutical manufacturing facility',
  },
  {
    id: 'chemical',
    name: 'Chemical',
    querySlug: 'chemical',
    description:
      'Support recruitment for chemical manufacturing and plant-related operational requirements.',
    roles: [
      'Chemical Plant Operator',
      'Production Assistant',
      'Plant Technician',
      'Apprentice',
      'Process Operator',
    ],
    image: chemicalImg,
    imageAlt: 'Chemical industrial facility',
  },
  {
    id: 'manufacturing',
    name: 'Manufacturing',
    querySlug: 'manufacturing',
    description:
      'Support workforce recruitment for manufacturing, production, and assembly operations.',
    roles: [
      'Machine Operator',
      'Production Associate',
      'Assembly Worker',
      'Maintenance Assistant',
      'Manufacturing Trainee',
    ],
    image: manufacturingImg,
    imageAlt: 'Modern manufacturing facility',
  },
  {
    id: 'bpo',
    name: 'BPO',
    querySlug: 'bpo',
    description:
      'Support recruitment for business process outsourcing and customer service positions.',
    roles: [
      'Customer Support Executive',
      'Process Associate',
      'Voice Process Executive',
      'Non-Voice Process Executive',
      'Back Office Executive',
    ],
    image: bpoImg,
    imageAlt: 'Modern BPO office',
  },
  {
    id: 'hr-corporate',
    name: 'HR and Corporate',
    querySlug: 'hr-corporate',
    description:
      'Support recruitment for human resources, administration, and general corporate positions.',
    roles: [
      'HR Recruiter',
      'HR Assistant',
      'Office Administrator',
      'Payroll Executive',
      'Recruitment Coordinator',
    ],
    image: corporateImg,
    imageAlt: 'Professional corporate office',
  },
] as const

const SUPPORT_CARDS = [
  {
    title: 'For Job Seekers',
    description:
      'Explore opportunities based on your qualifications, experience, and career interests.',
    icon: Users,
    useAccent: false,
  },
  {
    title: 'For Employers',
    description:
      "Connect with candidates for your organization's recruitment requirements.",
    icon: Building2,
    useAccent: true,
  },
  {
    title: 'For Apprentices',
    description:
      'Explore suitable apprenticeship opportunities and related recruitment information.',
    icon: GraduationCap,
    useAccent: false,
  },
] as const

export function Industries() {
  return (
    <>
      {/* 1. Industries Hero */}
      <section className="bg-gradient-to-br from-light-blue/70 via-surface to-background bg-grid-pattern py-12 sm:py-16 lg:py-20">
        <Container>
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <Badge variant="primary" className="mb-4 uppercase tracking-wider">
                INDUSTRIES WE SERVE
              </Badge>
              <h1 className="text-3xl font-bold tracking-tight text-primary sm:text-4xl lg:text-5xl lg:leading-[1.15]">
                Connecting Talent Across Multiple{' '}
                <span className="text-secondary">Industry Sectors</span>
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-text-secondary sm:text-lg">
                ADNV Enterprises supports recruitment requirements across pharmaceutical,
                chemical, manufacturing, BPO, HR, and corporate sectors. We help
                candidates explore relevant opportunities and employers coordinate their
                hiring requirements.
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
                  src={manufacturingImg}
                  alt="Industrial and corporate sectors served by ADNV Enterprises"
                  className="aspect-16/10 w-full object-cover lg:aspect-4/3"
                />
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* 2. Five Detailed Industry Cards */}
      <section className="bg-background py-14 sm:py-18 lg:py-20">
        <Container>
          <SectionHeading
            eyebrow="SECTOR FOCUS"
            title="Industries & Example Roles"
            description="Illustrative examples of roles we support across key sectors. Listed roles represent recruitment focus areas rather than confirmed live vacancies."
          />

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {DETAILED_INDUSTRIES.map((industry) => (
              <Card
                key={industry.id}
                className="flex h-full flex-col overflow-hidden p-0"
              >
                <div className="aspect-16/10 w-full overflow-hidden bg-background">
                  <img
                    src={industry.image}
                    alt={industry.imageAlt}
                    className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                  />
                </div>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="flex items-center gap-2">
                      <Briefcase
                        className="h-4 w-4 shrink-0 text-secondary"
                        aria-hidden="true"
                      />
                      <h2 className="text-lg font-bold text-primary">
                        {industry.name}
                      </h2>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                      {industry.description}
                    </p>

                    <div className="mt-4 border-t border-border pt-4">
                      <p className="text-xs font-semibold uppercase tracking-wider text-secondary">
                        Example Roles
                      </p>
                      <ul className="mt-2 space-y-1.5 text-sm text-text-dark">
                        {industry.roles.map((role) => (
                          <li key={role} className="flex items-center gap-2">
                            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                            <span>{role}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="mt-6 pt-2">
                    <Link to={`/jobs?industry=${industry.querySlug}`}>
                      <Button variant="primary" size="sm" className="w-full">
                        <span>Explore Opportunities</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    </Link>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </Container>
      </section>

      {/* 3. Recruitment Support Across Different Business Needs */}
      <section className="bg-surface py-14 sm:py-18 lg:py-20">
        <Container>
          <SectionHeading
            eyebrow="TAILORED SUPPORT"
            title="Recruitment Support Across Different Business Needs"
            align="center"
          />

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {SUPPORT_CARDS.map(({ title, description, icon: Icon, useAccent }) => (
              <Card key={title} className="flex h-full flex-col bg-background/60">
                <div
                  className={`mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl ${
                    useAccent
                      ? 'bg-accent/15 text-accent'
                      : 'bg-primary/10 text-primary'
                  }`}
                >
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-bold text-primary">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                  {description}
                </p>
              </Card>
            ))}
          </div>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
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
        </Container>
      </section>

      {/* 4. Final CTA */}
      <section className="bg-primary py-14 text-white sm:py-16">
        <Container>
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Let&apos;s Connect the Right Talent with the Right Opportunity
            </h2>
            <p className="mt-3 text-base leading-relaxed text-white/80">
              Whether you are an employer looking for workforce support or a candidate
              exploring career opportunities, ADNV Enterprises welcomes your enquiry.
            </p>
            <div className="mt-7">
              <Link to="/contact">
                <Button variant="secondary" size="lg">
                  Contact ADNV Enterprises
                </Button>
              </Link>
            </div>
          </div>
        </Container>
      </section>
    </>
  )
}
