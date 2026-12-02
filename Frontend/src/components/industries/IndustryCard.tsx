import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Building2 } from 'lucide-react'
import type { Industry } from '../../types/industry'
import { Card } from '../ui'

export interface IndustryCardProps {
  industry: Industry
}

export function IndustryCard({ industry }: IndustryCardProps) {
  const [imgError, setImgError] = useState(false)
  const jobsUrl = `/jobs?industry=${encodeURIComponent(industry.queryValue)}`

  return (
    <Card className="flex h-full flex-col overflow-hidden p-0">
      {/* Industry Image */}
      <div className="relative aspect-16/10 w-full overflow-hidden bg-background">
        {!imgError ? (
          <img
            src={industry.image}
            alt={industry.imageAlt}
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-primary/5 text-primary">
            <Building2 className="h-10 w-10" aria-hidden="true" />
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between p-6">
        <div>
          <h3 className="text-lg font-bold text-primary">{industry.name}</h3>
          <p className="mt-2 text-sm leading-relaxed text-text-secondary">
            {industry.description}
          </p>

          {industry.exampleRoles.length > 0 && (
            <div className="mt-4 border-t border-border pt-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-secondary">
                Example Roles
              </p>
              <ul className="mt-2 space-y-1.5 text-sm text-text-dark">
                {industry.exampleRoles.map((role) => (
                  <li key={role} className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                    <span>{role}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="mt-6 pt-2">
          <Link
            to={jobsUrl}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-secondary transition-colors duration-200 hover:text-primary"
          >
            <span>Explore Opportunities</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </Card>
  )
}
