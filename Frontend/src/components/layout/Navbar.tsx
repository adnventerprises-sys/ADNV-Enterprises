import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Briefcase, ChevronDown, Menu, X } from 'lucide-react'
import { Button, Container } from '../ui'
import {
  getPublicIndustries,
  getPublicServices,
} from '../../services/publicCatalog'

interface NavDropdownItem {
  label: string
  to: string
}

type DropdownKey = 'services' | 'industries' | null

export function Navbar() {
  const [openDropdown, setOpenDropdown] = useState<DropdownKey>(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [mobileExpanded, setMobileExpanded] = useState<DropdownKey>(null)
  const [servicesItems, setServicesItems] = useState<NavDropdownItem[]>([])
  const [industriesItems, setIndustriesItems] = useState<NavDropdownItem[]>([])
  const [loadingDropdown, setLoadingDropdown] = useState<DropdownKey>(null)
  const [dropdownError, setDropdownError] = useState<string | null>(null)
  const navRef = useRef<HTMLElement>(null)
  const location = useLocation()

  // Close menus when a navigation item changes the route or hash.
  useEffect(() => {
    setOpenDropdown(null)
    setMobileOpen(false)
    setMobileExpanded(null)
  }, [location.pathname, location.hash])

  useEffect(() => {
    const activeDropdown = mobileOpen ? mobileExpanded : openDropdown
    if (!activeDropdown) return

    const controller = new AbortController()
    setLoadingDropdown(activeDropdown)
    setDropdownError(null)

    const loadItems = async () => {
      try {
        if (activeDropdown === 'services') {
          const records = await getPublicServices(controller.signal)
          if (controller.signal.aborted) return
          setServicesItems([
            { label: 'All Services', to: '/services-industries#services-section' },
            ...records.map((record) => ({
              label: record.name,
              to: `/services-industries#${encodeURIComponent(record.slug)}`,
            })),
          ])
        } else {
          const records = await getPublicIndustries(controller.signal)
          if (controller.signal.aborted) return
          setIndustriesItems([
            { label: 'All Industries', to: '/services-industries#industries-section' },
            ...records.map((record) => ({
              label: record.name,
              to: `/services-industries#${encodeURIComponent(record.slug)}`,
            })),
          ])
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setDropdownError(
            error instanceof Error ? error.message : 'Please try again.',
          )
        }
      } finally {
        if (!controller.signal.aborted) setLoadingDropdown(null)
      }
    }

    void loadItems()
    return () => controller.abort()
  }, [mobileExpanded, mobileOpen, openDropdown])

  // Close dropdowns on outside click or Escape key
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setOpenDropdown(null)
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenDropdown(null)
        setMobileOpen(false)
        setMobileExpanded(null)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  const toggleDropdown = (key: Exclude<DropdownKey, null>) => {
    setOpenDropdown((prev) => (prev === key ? null : key))
  }

  const toggleMobileSubmenu = (key: Exclude<DropdownKey, null>) => {
    setMobileExpanded((prev) => (prev === key ? null : key))
  }

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-lg px-2.5 py-1.5 text-sm font-medium transition-colors duration-200 whitespace-nowrap ${
      isActive
        ? 'bg-light-blue text-secondary font-semibold'
        : 'text-text-dark hover:bg-background hover:text-secondary'
    }`

  const activeHash = location.hash.replace(/^#/, '')
  const isServiceHash = servicesItems.some((item) =>
    item.to.endsWith(`#${activeHash}`),
  )
  const isIndustryHash = industriesItems.some((item) =>
    item.to.endsWith(`#${activeHash}`),
  )
  const isServicesActive =
    location.pathname.startsWith('/services/') ||
    (location.pathname.startsWith('/services') && isServiceHash)
  const isIndustriesActive =
    location.pathname.startsWith('/industries/') || isIndustryHash

  return (
    <header
      ref={navRef}
      className="sticky top-0 z-50 w-full border-b border-border bg-surface/95 shadow-xs backdrop-blur-xs"
    >
      <Container>
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Logo */}
          <Link
            to="/"
            className="flex shrink-0 items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 rounded-md"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-white">
              <Briefcase className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="flex flex-col leading-none">
              <span className="text-base font-bold tracking-tight text-primary sm:text-lg">
                ADNV <span className="text-secondary">Enterprises</span>
              </span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Primary navigation" className="hidden items-center gap-5 lg:flex">
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/about" className={navLinkClass}>
              About Us
            </NavLink>

            {/* Services Dropdown */}
            <div className="relative">
              <button
                type="button"
                aria-expanded={openDropdown === 'services'}
                aria-controls="services-menu"
                onClick={() => toggleDropdown('services')}
                className={`inline-flex items-center gap-1 text-sm font-medium transition-colors duration-200 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 rounded-md px-1 py-0.5 ${
                  isServicesActive
                    ? 'text-secondary font-semibold'
                    : 'text-text-dark hover:text-secondary'
                }`}
              >
                <span>Services</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-200 ${
                    openDropdown === 'services' ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {openDropdown === 'services' && (
                <div
                  id="services-menu"
                  className="absolute left-0 top-full mt-2 w-60 rounded-xl border border-border bg-surface p-1.5 shadow-lg"
                >
                {loadingDropdown === 'services' ? (
                  <p role="status" className="px-3.5 py-2.5 text-sm text-text-secondary">
                    Loading services…
                  </p>
                ) : dropdownError ? (
                  <p role="alert" className="px-3.5 py-2.5 text-sm text-accent">
                    Services could not be loaded: {dropdownError}
                  </p>
                ) : servicesItems.map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      className={({ isActive }) =>
                        `block rounded-lg px-3.5 py-2.5 text-sm transition-colors duration-150 ${
                          isActive
                            ? 'bg-primary/5 font-semibold text-secondary'
                            : 'text-text-dark hover:bg-background hover:text-secondary'
                        }`
                      }
                    >
                      {item.label}
                    </NavLink>
                ))}
                </div>
              )}
            </div>

            {/* Industries Dropdown */}
            <div className="relative">
              <button
                type="button"
                aria-expanded={openDropdown === 'industries'}
                aria-controls="industries-menu"
                onClick={() => toggleDropdown('industries')}
                className={`inline-flex items-center gap-1 text-sm font-medium transition-colors duration-200 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 rounded-md px-1 py-0.5 ${
                  isIndustriesActive
                    ? 'text-secondary font-semibold'
                    : 'text-text-dark hover:text-secondary'
                }`}
              >
                <span>Industries</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-200 ${
                    openDropdown === 'industries' ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {openDropdown === 'industries' && (
                <div
                  id="industries-menu"
                  className="absolute left-0 top-full mt-2 w-56 rounded-xl border border-border bg-surface p-1.5 shadow-lg"
                >
                {loadingDropdown === 'industries' ? (
                  <p role="status" className="px-3.5 py-2.5 text-sm text-text-secondary">
                    Loading industries…
                  </p>
                ) : dropdownError ? (
                  <p role="alert" className="px-3.5 py-2.5 text-sm text-accent">
                    Industries could not be loaded: {dropdownError}
                  </p>
                ) : industriesItems.map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      className={({ isActive }) =>
                        `block rounded-lg px-3.5 py-2.5 text-sm transition-colors duration-150 ${
                          isActive
                            ? 'bg-primary/5 font-semibold text-secondary'
                            : 'text-text-dark hover:bg-background hover:text-secondary'
                        }`
                      }
                    >
                      {item.label}
                    </NavLink>
                ))}
                </div>
              )}
            </div>

            <NavLink to="/jobs" className={navLinkClass}>
              Find Jobs
            </NavLink>
            <NavLink to="/employers" className={navLinkClass}>
              For Employers
            </NavLink>
            <NavLink to="/contact" className={navLinkClass}>
              Contact Us
            </NavLink>
          </nav>

          {/* Desktop Right Actions */}
          <div className="hidden items-center gap-3 lg:flex">
            <Link to="/jobs">
              <Button variant="primary" size="sm" className="bg-accent text-primary hover:bg-accent/90">
                Explore Jobs
              </Button>
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex items-center justify-center rounded-lg border border-border p-2 text-text-dark transition-colors hover:bg-background lg:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </Container>

      {/* Mobile Slide-in Drawer */}
      {mobileOpen && (
        <div className="fixed inset-x-0 top-16 z-40 h-[calc(100vh-4rem)] overflow-y-auto border-t border-border bg-surface lg:hidden">
          <Container className="py-5">
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  `rounded-lg px-3 py-3 text-base font-medium ${
                    isActive ? 'bg-primary/5 text-secondary font-semibold' : 'text-text-dark'
                  }`
                }
              >
                Home
              </NavLink>
              <NavLink
                to="/about"
                className={({ isActive }) =>
                  `rounded-lg px-3 py-3 text-base font-medium ${
                    isActive ? 'bg-primary/5 text-secondary font-semibold' : 'text-text-dark'
                  }`
                }
              >
                About Us
              </NavLink>

              {/* Expandable Services */}
              <div>
                <button
                  type="button"
                  aria-expanded={mobileExpanded === 'services'}
                  onClick={() => toggleMobileSubmenu('services')}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-3 text-base font-medium text-text-dark hover:bg-background"
                >
                  <span>Services</span>
                  <ChevronDown
                    className={`h-4 w-4 transition-transform duration-200 ${
                      mobileExpanded === 'services' ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {mobileExpanded === 'services' && (
                  <div className="ml-3 flex flex-col gap-1 border-l border-border pl-3">
                  {loadingDropdown === 'services' ? (
                    <p role="status" className="px-3 py-2.5 text-sm text-text-secondary">
                      Loading services…
                    </p>
                  ) : dropdownError ? (
                    <p role="alert" className="px-3 py-2.5 text-sm text-accent">
                      Services could not be loaded: {dropdownError}
                    </p>
                  ) : servicesItems.map((item) => (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        className={({ isActive }) =>
                          `rounded-lg px-3 py-2.5 text-sm ${
                            isActive
                              ? 'bg-primary/5 font-semibold text-secondary'
                              : 'text-text-secondary hover:text-text-dark'
                          }`
                        }
                      >
                        {item.label}
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>

              {/* Expandable Industries */}
              <div>
                <button
                  type="button"
                  aria-expanded={mobileExpanded === 'industries'}
                  onClick={() => toggleMobileSubmenu('industries')}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-3 text-base font-medium text-text-dark hover:bg-background"
                >
                  <span>Industries</span>
                  <ChevronDown
                    className={`h-4 w-4 transition-transform duration-200 ${
                      mobileExpanded === 'industries' ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {mobileExpanded === 'industries' && (
                  <div className="ml-3 flex flex-col gap-1 border-l border-border pl-3">
                    {loadingDropdown === 'industries' ? (
                      <p role="status" className="px-3 py-2.5 text-sm text-text-secondary">
                        Loading industries…
                      </p>
                    ) : dropdownError ? (
                      <p role="alert" className="px-3 py-2.5 text-sm text-accent">
                        Industries could not be loaded: {dropdownError}
                      </p>
                    ) : industriesItems.map((item) => (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        className={({ isActive }) =>
                          `rounded-lg px-3 py-2.5 text-sm ${
                            isActive
                              ? 'bg-primary/5 font-semibold text-secondary'
                              : 'text-text-secondary hover:text-text-dark'
                          }`
                        }
                      >
                        {item.label}
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>

              <NavLink
                to="/jobs"
                className={({ isActive }) =>
                  `rounded-lg px-3 py-3 text-base font-medium ${
                    isActive ? 'bg-primary/5 text-secondary font-semibold' : 'text-text-dark'
                  }`
                }
              >
                Find Jobs
              </NavLink>
              <NavLink
                to="/employers"
                className={({ isActive }) =>
                  `rounded-lg px-3 py-3 text-base font-medium ${
                    isActive ? 'bg-primary/5 text-secondary font-semibold' : 'text-text-dark'
                  }`
                }
              >
                For Employers
              </NavLink>
              <NavLink
                to="/contact"
                className={({ isActive }) =>
                  `rounded-lg px-3 py-3 text-base font-medium ${
                    isActive ? 'bg-primary/5 text-secondary font-semibold' : 'text-text-dark'
                  }`
                }
              >
                Contact Us
              </NavLink>
            </nav>

            <div className="mt-6 flex flex-col gap-3 border-t border-border pt-5">
              <Link to="/jobs" className="w-full">
                <Button variant="primary" size="md" className="w-full bg-accent text-primary hover:bg-accent/90">
                  Explore Jobs
                </Button>
              </Link>
            </div>
          </Container>
        </div>
      )}
    </header>
  )
}
