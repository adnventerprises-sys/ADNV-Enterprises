import { useState } from 'react'
import {
  Building2,
  ChevronDown,
  ExternalLink,
  MapPin,
  Navigation,
  Users,
} from 'lucide-react'
import corporateImg from '../../assets/industries/corporate.jpg'
import { ContactForm } from '../../components/contact/ContactForm'
import { Badge, Button, Card, Container, SectionHeading } from '../../components/ui'

const FAQS = [
  {
    question: 'How can I apply for a job?',
    answer:
      'Visit the Find Jobs page, select a suitable opportunity, and use the application form.',
  },
  {
    question: 'How can an employer share hiring requirements?',
    answer:
      'Visit the For Employers page and complete the hiring requirement form.',
  },
  {
    question: 'Which industries does ADNV Enterprises support?',
    answer:
      'Pharmaceutical, chemical, manufacturing, BPO, HR, and corporate sectors.',
  },
  {
    question: 'How can I contact ADNV Enterprises?',
    answer:
      'Use the contact enquiry form or the verified contact information published on this page.',
  },
] as const

export function Contact() {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0)

  const toggleFaq = (index: number) => {
    setOpenFaqIndex((prev) => (prev === index ? null : index))
  }

  return (
    <>
      {/* 1. Contact Hero */}
      <section className="border-b border-border bg-gradient-to-br from-light-blue/70 via-surface to-background bg-grid-pattern py-12 sm:py-16">
        <Container>
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <Badge variant="primary" className="mb-4 uppercase tracking-wider">
                GET IN TOUCH
              </Badge>
              <h1 className="text-3xl font-bold tracking-tight text-primary sm:text-4xl lg:text-5xl">
                Let&apos;s Start a <span className="text-secondary">Conversation</span>
              </h1>
              <p className="mt-4 text-base leading-relaxed text-text-secondary sm:text-lg">
                Whether you are looking for your next career opportunity or seeking
                recruitment support for your organization, ADNV Enterprises is ready to
                hear from you.
              </p>
            </div>
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-border bg-surface p-2 shadow-lg">
                <img
                  src={corporateImg}
                  alt="ADNV Enterprises corporate office in Hyderabad"
                  className="aspect-16/10 w-full rounded-xl object-cover lg:aspect-4/3"
                />
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* 2. Contact Information + Enquiry Form */}
      <section className="bg-background py-12 sm:py-16">
        <Container>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Left Column: Contact Info Cards & Location */}
            <div className="space-y-5 lg:col-span-5">
              <Card hoverable={false} className="flex items-start gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <MapPin className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-base font-bold text-primary">Office Location</h2>
                  <p className="mt-1 text-sm text-text-secondary">
                    Kukatpally, Hyderabad, Telangana, India.
                  </p>
                </div>
              </Card>

              <Card hoverable={false} className="flex items-start gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-accent">
                  <Navigation className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-base font-bold text-primary">Nearby Landmark</h2>
                  <p className="mt-1 text-sm text-text-secondary">
                    Near JNTU College Metro Station, Kukatpally, Hyderabad.
                  </p>
                </div>
              </Card>

              <Card hoverable={false} className="flex items-start gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Building2 className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-base font-bold text-primary">
                    Business Enquiries
                  </h2>
                  <p className="mt-1 text-sm text-text-secondary">
                    For employer recruitment and staffing enquiries.
                  </p>
                  <p className="mt-1.5 text-xs font-medium text-text-secondary">
                    Contact details to be updated
                  </p>
                </div>
              </Card>

              <Card hoverable={false} className="flex items-start gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-secondary/10 text-secondary">
                  <Users className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-base font-bold text-primary">
                    Candidate Support
                  </h2>
                  <p className="mt-1 text-sm text-text-secondary">
                    For job opportunities and application-related enquiries.
                  </p>
                  <p className="mt-1.5 text-xs font-medium text-text-secondary">
                    Contact details to be updated
                  </p>
                </div>
              </Card>

              {/* Location Card */}
              <Card hoverable={false} className="bg-primary text-white">
                <h2 className="text-base font-bold text-white">ADNV Enterprises</h2>
                <p className="mt-1.5 text-sm text-white/80">
                  Kukatpally, Hyderabad, Telangana, India
                  <br />
                  Near JNTU College Metro Station
                </p>
                <div className="mt-4">
                  <a
                    href="https://www.google.com/maps/search/?api=1&query=JNTU+College+Metro+Station+Kukatpally+Hyderabad+Telangana+India"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Button variant="secondary" size="sm">
                      <span>View Location</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </Button>
                  </a>
                </div>
              </Card>
            </div>

            {/* Right Column: Contact Enquiry Form */}
            <div className="lg:col-span-7">
              <ContactForm />
            </div>
          </div>
        </Container>
      </section>

      {/* 3. Frequently Asked Questions */}
      <section className="bg-surface py-14 sm:py-18">
        <Container>
          <SectionHeading
            eyebrow="FAQ"
            title="Frequently Asked Questions"
            description="Quick answers to common questions from job seekers and employers."
            align="center"
          />

          <div className="mx-auto mt-10 max-w-3xl space-y-3">
            {FAQS.map((faq, index) => {
              const isOpen = openFaqIndex === index
              return (
                <div
                  key={faq.question}
                  className="overflow-hidden rounded-xl border border-border bg-background/50"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => toggleFaq(index)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-primary transition-colors hover:bg-background sm:text-base"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-secondary transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-border px-5 py-4 text-sm leading-relaxed text-text-secondary">
                      {faq.answer}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </Container>
      </section>
    </>
  )
}
