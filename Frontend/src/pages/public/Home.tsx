import corporateImg from '../../assets/industries/corporate.jpg'
import { FeaturedJobs } from '../../components/home/FeaturedJobs'
import { HeroSection } from '../../components/home/HeroSection'
import { IndustriesSection } from '../../components/home/IndustriesSection'
import { ServicesSection } from '../../components/home/ServicesSection'
import { WhyChooseSection } from '../../components/home/WhyChooseSection'

export function Home() {
  return (
    <div className="relative min-h-screen">
      {/* Fixed Full-Page Background Image */}
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-10 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${corporateImg})` }}
      />
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-10 bg-gradient-to-b from-primary/35 via-background/70 to-primary/40 backdrop-blur-[2px]"
      />

      <HeroSection />
      <FeaturedJobs />
      <ServicesSection />
      <IndustriesSection />
      <WhyChooseSection />
    </div>
  )
}
