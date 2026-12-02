import type { ReactNode } from 'react'
import { Briefcase, CheckCircle2 } from 'lucide-react'
import { Container } from '../ui'

export interface AuthLayoutProps {
  children: ReactNode
  badgeText: string
  sideTitle: string
  sideDescription: string
}

const HIGHLIGHTS = [
  'Recruitment support across multiple industries',
  'Structured candidate and employer coordination',
  'Based in Kukatpally, Hyderabad',
] as const

export function AuthLayout({
  children,
  badgeText,
  sideTitle,
  sideDescription,
}: AuthLayoutProps) {
  return (
    <section className="bg-background py-10 sm:py-14 lg:py-16">
      <Container>
        <div className="mx-auto grid max-w-5xl grid-cols-1 overflow-hidden rounded-2xl border border-border bg-surface shadow-sm lg:grid-cols-12">
          {/* Left Brand Panel */}
          <div className="flex flex-col justify-between bg-primary p-8 text-white sm:p-10 lg:col-span-5">
            <div>
              <div className="inline-flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/15 text-white">
                  <Briefcase className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="text-lg font-bold tracking-tight">
                  ADNV Enterprises
                </span>
              </div>

              <span className="mt-6 inline-block rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-accent">
                {badgeText}
              </span>

              <h2 className="mt-4 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {sideTitle}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-white/80 sm:text-base">
                {sideDescription}
              </p>
            </div>

            <ul className="mt-8 space-y-3 border-t border-white/15 pt-6 text-sm text-white/90">
              {HIGHLIGHTS.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Right Form Panel */}
          <div className="p-6 sm:p-10 lg:col-span-7">{children}</div>
        </div>
      </Container>
    </section>
  )
}
