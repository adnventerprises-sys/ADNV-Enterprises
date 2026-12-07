import { Link } from 'react-router-dom'
import { Briefcase, MapPin } from 'lucide-react'
import { Container } from '../ui'

const QUICK_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'About Us', to: '/about' },
  { label: 'Services', to: '/services-industries#services-section' },
  { label: 'Industries', to: '/services-industries#industries-section' },
] as const

const PORTAL_LINKS = [
  { label: 'Find Jobs', to: '/jobs' },
  { label: 'For Employers', to: '/employers' },
  { label: 'Contact Us', to: '/contact' },
] as const

export function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="border-t border-border bg-primary text-white">
      <Container className="py-12">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="sm:col-span-2 lg:col-span-1">
            <Link to="/" className="inline-flex items-center gap-2.5 text-white">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/15">
                <Briefcase className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="text-lg font-bold tracking-tight">
                ADNV Enterprises
              </span>
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-white/75">
              Connecting Talent with Opportunities. Supporting job seekers and
              employers across pharmaceutical, chemical, manufacturing, BPO, HR, and
              corporate sectors.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-accent">
              Company
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              {QUICK_LINKS.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="text-white/80 transition-colors hover:text-white"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Portal Links */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-accent">
              Portals
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              {PORTAL_LINKS.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="text-white/80 transition-colors hover:text-white"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Location */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-accent">
              Location
            </h3>
            <p className="mt-3 flex items-start gap-2 text-sm text-white/80">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
              <span>
                Kukatpally, Hyderabad,
                <br />
                Telangana, India
              </span>
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/15 pt-6 text-xs text-white/70 sm:flex-row">
          <p>&copy; {year} ADNV Enterprises. All rights reserved.</p>
          <p>Sponsored by: Quantum Digital Labs Pvt Ltd</p>
        </div>
      </Container>
    </footer>
  )
}
