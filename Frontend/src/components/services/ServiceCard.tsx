import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import type { Service } from '../../types/service'
import { Card } from '../ui'

export interface ServiceCardProps {
  service: Service
}

export function ServiceCard({ service }: ServiceCardProps) {
  const { title, description, icon: Icon, to, useAccent, image, imageAlt } = service

  const iconContainerClasses = useAccent
    ? 'bg-accent text-primary'
    : 'bg-surface/95 text-primary'

  return (
    <Card className="group flex h-full flex-col overflow-hidden bg-surface p-0 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
      {/* Realistic Service Image */}
      <div className="relative aspect-16/10 w-full overflow-hidden bg-primary/5">
        <img
          src={image}
          alt={imageAlt}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-primary/50 via-transparent to-transparent" />
        <div
          className={`absolute bottom-3 left-4 inline-flex h-10 w-10 items-center justify-center rounded-xl shadow-sm backdrop-blur-xs ${iconContainerClasses}`}
        >
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between p-6">
        <div>
          <h3 className="text-lg font-bold text-primary">{title}</h3>
          <p className="mt-2.5 text-sm leading-relaxed text-text-secondary">
            {description}
          </p>
        </div>

        <div className="mt-6 pt-2">
          <Link
            to={to}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-secondary transition-colors duration-200 hover:text-primary"
          >
            <span>Learn More</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </Card>
  )
}
