import { CatalogState } from '../catalog/CatalogState'
import { ServiceCard } from '../services/ServiceCard'
import { Container, SectionHeading } from '../ui'
import { usePublicServices } from '../../hooks/usePublicCatalog'
import { toServiceCard } from '../../utils/publicCatalog'

export function ServicesSection() {
  const { items, isLoading, error } = usePublicServices()
  const services = items.map(toServiceCard)

  return (
    <section className="bg-white/75 backdrop-blur-md py-14 sm:py-18 lg:py-20">
      <Container>
        <SectionHeading
          eyebrow="WHAT WE DO"
          title="Recruitment & Staffing Solutions"
          description="We provide recruitment and workforce solutions to help businesses find suitable talent across multiple industries."
        />

        {services.length === 0 ? (
          <div className="mt-10">
            <CatalogState
              isLoading={isLoading}
              error={error}
              emptyMessage="No active services are available right now."
            />
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <ServiceCard key={service.id} service={service} />
            ))}
          </div>
        )}
      </Container>
    </section>
  )
}
