import { Link } from 'react-router-dom'
import { ArrowRight, Briefcase, Building2, CheckCircle2, Users } from 'lucide-react'
import heroRecruitmentImg from '../../assets/hero-recruitment.jpg'
import { Badge, Button, Container } from '../ui'
import { JobSearchBar } from './JobSearchBar'

const TRUST_INDICATORS = [
  {
    icon: Briefcase,
    label: 'Recruitment Solutions',
    sublabel: 'Permanent, Contract & NAPS',
  },
  {
    icon: Building2,
    label: 'Multiple Industry Sectors',
    sublabel: 'Pharma, Chemical, Mfg, BPO & HR',
  },
  {
    icon: Users,
    label: 'Candidate Support',
    sublabel: 'End-to-end screening & onboarding',
  },
] as const

export function HeroSection() {
  return (
    <section className="relative flex min-h-[calc(100vh-4rem)] items-center overflow-hidden py-12 sm:py-16 lg:py-20">
      {/* Background Image with Executive Navy Overlay */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${heroRecruitmentImg})` }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-primary/95 via-primary/85 to-primary/65"
      />

      <Container className="relative z-10">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column */}
          <div className="lg:col-span-8">
            <Badge className="mb-4 bg-accent text-primary tracking-wider uppercase">
              Your Career &amp; Hiring Partner
            </Badge>

            <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-[3.25rem] lg:leading-[1.12]">
              Connecting Talent with the{' '}
              <span className="text-accent">Right Opportunities</span>
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/85 sm:text-lg">
              Explore career opportunities across pharmaceutical, chemical, manufacturing,
              BPO, and corporate industries. We help candidates connect with suitable
              roles and support employers with structured recruitment solutions.
            </p>

            {/* CTA Buttons */}
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link to="/jobs" className="w-full sm:w-auto">
                <Button
                  variant="primary"
                  size="lg"
                  className="w-full bg-accent text-primary hover:bg-accent/90 sm:w-auto"
                >
                  Explore Jobs
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </Link>
              <Link to="/employers" className="w-full sm:w-auto">
                <Button
                  variant="outline"
                  size="lg"
                  className="w-full border-white/30 bg-white/10 text-white backdrop-blur-xs hover:bg-white/20 sm:w-auto"
                >
                  Hire Talent
                </Button>
              </Link>
            </div>

            {/* Trust Statement */}
            <p className="mt-4 flex items-center gap-2 text-sm text-white/80">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
              <span>Supporting job seekers and employers across Hyderabad &amp; pan-India.</span>
            </p>

            {/* Job Search Card */}
            <div className="mt-2">
              <JobSearchBar />
            </div>
          </div>

          {/* Right Column: Glassmorphic Quick-Connect Card */}
          <div className="hidden lg:col-span-4 lg:block">
            <div className="rounded-2xl border border-white/15 bg-white/10 p-6 text-white shadow-2xl backdrop-blur-md">
              <p className="text-xs font-semibold uppercase tracking-wider text-accent">
                ADNV Enterprises
              </p>
              <h2 className="mt-2 text-xl font-bold text-white">
                Streamlined Workforce Solutions
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-white/80">
                From permanent placements to NAPS-linked apprentice hiring and contract
                staffing, we deliver vetted talent fast.
              </p>

              <div className="mt-6 space-y-3 border-t border-white/15 pt-5 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-white/75">Primary Hub</span>
                  <span className="font-semibold text-white">Kukatpally, Hyderabad</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-white/75">Core Sectors</span>
                  <span className="font-semibold text-white">Pharma, Mfg, BPO, HR</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-white/75">Hiring Models</span>
                  <span className="font-semibold text-white">Perm, Contract, Payroll</span>
                </div>
              </div>

              <div className="mt-6">
                <Link
                  to="/services-industries"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-white/90"
                >
                  <span>View Services &amp; Industries</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Trust Indicators */}
        <div className="mt-12 grid grid-cols-1 gap-4 border-t border-white/15 pt-8 sm:grid-cols-3">
          {TRUST_INDICATORS.map(({ icon: Icon, label, sublabel }) => (
            <div
              key={label}
              className="flex items-center gap-3.5 rounded-xl border border-white/15 bg-white/10 px-4 py-3.5 backdrop-blur-md"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent/20 text-accent">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <span className="block text-sm font-semibold text-white">{label}</span>
                <span className="block text-xs text-white/75">{sublabel}</span>
              </div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  )
}
