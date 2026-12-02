import { CatalogState } from '../catalog/CatalogState'
import { IndustryCard } from '../industries/IndustryCard'
import { Container, SectionHeading } from '../ui'
import { usePublicIndustries } from '../../hooks/usePublicCatalog'
import { toIndustryCard } from '../../utils/publicCatalog'

export function IndustriesSection() {
  const { items, isLoading, error } = usePublicIndustries()
  const industries = items.map(toIndustryCard)

  return (
    <section className="bg-light-blue/75 backdrop-blur-md py-14 sm:py-18 lg:py-20">
      <Container>
        <SectionHeading
          eyebrow="INDUSTRIES WE SERVE"
          title="Connecting Talent Across Multiple Industries"
          description="We support recruitment and workforce requirements across industrial, manufacturing and corporate sectors."
        />

        {industries.length === 0 ? (
          <div className="mt-10">
            <CatalogState
              isLoading={isLoading}
              error={error}
              emptyMessage="No active industries are available right now."
            />
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {industries.map((industry) => (
              <IndustryCard key={industry.id} industry={industry} />
            ))}
          </div>
        )}
      </Container>
    </section>
  )
}
