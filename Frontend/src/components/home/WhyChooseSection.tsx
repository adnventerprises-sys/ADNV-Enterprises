import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Compass,
  Factory,
  Handshake,
  MessageSquareText,
} from 'lucide-react'
import { Button, Card, Container, SectionHeading } from '../ui'

const BENEFITS = [
  {
    title: 'Industry-Focused Recruitment',
    description:
      'Recruitment support across pharmaceutical, chemical, manufacturing, BPO, HR, and corporate sectors.',
    icon: Factory,
    useAccent: false,
  },
  {
    title: 'Candidate-Focused Guidance',
    description:
      'Helping candidates understand available opportunities and the application process.',
    icon: Compass,
    useAccent: true,
  },
  {
    title: 'Employer Hiring Support',
    description:
      'Supporting organizations with recruitment coordination and manpower requirements.',
    icon: Handshake,
    useAccent: false,
  },
  {
    title: 'Clear Communication',
    description:
      'Maintaining clear communication and organized coordination throughout the recruitment process.',
    icon: MessageSquareText,
    useAccent: true,
  },
] as const

const PROCESS_STEPS = [
  {
    step: '01',
    title: 'Understand Requirements',
    description:
      "Understand the employer's hiring needs or candidate's career interests.",
  },
  {
    step: '02',
    title: 'Source Candidates',
    description:
      'Identify potential candidates based on relevant requirements.',
  },
  {
    step: '03',
    title: 'Screening and Coordination',
    description:
      'Coordinate candidate details and the interview process.',
  },
  {
    step: '04',
    title: 'Hiring Support',
    description:
      'Support communication and coordination during the hiring process.',
  },
] as const

export function WhyChooseSection() {
  return (
    <section className="bg-white/75 backdrop-blur-md py-14 sm:py-18 lg:py-20">
      <Container>
        <SectionHeading
          eyebrow="WHY CHOOSE ADNV"
          title="A Recruitment Partner Focused on People and Business Needs"
          description="ADNV Enterprises supports candidates in finding suitable career opportunities and helps employers connect with potential talent. Our recruitment approach focuses on understanding requirements, coordinating with candidates, and supporting the hiring process."
        />

        {/* Four Key Benefits */}
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map(({ title, description, icon: Icon, useAccent }) => (
            <Card key={title} className="flex h-full flex-col bg-background/60">
              <div
                className={`mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl ${
                  useAccent
                    ? 'bg-accent/15 text-accent'
                    : 'bg-primary/10 text-primary'
                }`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="text-base font-bold text-primary">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                {description}
              </p>
            </Card>
          ))}
        </div>

        {/* Recruitment Process */}
        <div className="mt-14 rounded-2xl bg-primary p-6 text-white shadow-lg sm:p-8 lg:p-10">
          <div className="max-w-xl">
            <span className="inline-block rounded-full bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-widest text-accent">
              OUR PROCESS
            </span>
            <h3 className="mt-3 text-xl font-bold text-white sm:text-2xl">
              How Our Recruitment Process Works
            </h3>
          </div>

          <ol className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-4 lg:gap-5">
            {PROCESS_STEPS.map(({ step, title, description }, index) => (
              <li
                key={step}
                className="relative flex flex-row items-start gap-4 lg:flex-col lg:gap-3"
              >
                {/* Vertical connector on mobile */}
                {index < PROCESS_STEPS.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="absolute left-5 top-11 bottom-0 w-px bg-white/20 lg:hidden"
                  />
                )}

                <div className="flex w-full items-center gap-3">
                  <span className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-bold text-primary shadow-sm">
                    {step}
                  </span>
                  {index < PROCESS_STEPS.length - 1 && (
                    <div
                      aria-hidden="true"
                      className="hidden flex-1 items-center lg:flex"
                    >
                      <span className="h-px w-full bg-white/20" />
                      <ArrowRight className="ml-1 h-4 w-4 shrink-0 text-accent" />
                    </div>
                  )}
                </div>

                <div className="pb-4 lg:pb-0">
                  <h4 className="text-base font-bold text-white">{title}</h4>
                  <p className="mt-1.5 text-sm leading-relaxed text-white/80">
                    {description}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        {/* Call-to-Action Buttons */}
        <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link to="/jobs" className="w-full sm:w-auto">
            <Button variant="primary" size="lg" className="w-full sm:w-auto">
              Explore Job Opportunities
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
  )
}
