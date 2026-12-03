import { ServiceCard } from '@/components/sections/services/ServiceCard'
import { Button } from '@/components/ui/Button'
import { Reveal } from '@/components/ui/Reveal'
import { Section } from '@/components/ui/Section'
import { SECTION_IDS } from '@/data/sectionIds'
import { useCopy } from '@/hooks/useCopy'

export function ServicesSection() {
  const { sectionIntros, services } = useCopy()

  return (
    <Section id={SECTION_IDS.services} intro={sectionIntros.services}>
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        {services.items.map((service, index) => (
          <Reveal key={service.id} delay={index} className="h-full">
            <ServiceCard service={service} />
          </Reveal>
        ))}
      </div>
      <div className="mt-12 flex justify-center">
        <Button href={services.cta.href} variant="primary" size="lg">
          {services.cta.label}
        </Button>
      </div>
    </Section>
  )
}
