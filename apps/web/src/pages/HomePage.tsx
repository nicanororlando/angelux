import { Hero } from '@/components/sections/hero/Hero'
import { HowWeWorkSection } from '@/components/sections/how-we-work/HowWeWorkSection'
import { ServicesSection } from '@/components/sections/services/ServicesSection'
import { UseCasesSection } from '@/components/sections/use-cases/UseCasesSection'
import { Section } from '@/components/ui/Section'
import { CONTENT_SECTION_IDS, SECTION_IDS } from '@/data/sectionIds'
import { useCopy } from '@/hooks/useCopy'

// Sections built by their own components; the rest still render their intro until their task lands.
const BUILT_SECTIONS: readonly string[] = [
  SECTION_IDS.services,
  SECTION_IDS.process,
  SECTION_IDS.useCases,
]

export function HomePage() {
  const { sectionIntros } = useCopy()

  return (
    <>
      <Hero />
      <ServicesSection />
      <HowWeWorkSection />
      <UseCasesSection />
      {CONTENT_SECTION_IDS.filter((id) => !BUILT_SECTIONS.includes(id)).map((id, index) => (
        <Section
          key={id}
          id={id}
          intro={sectionIntros[id]}
          tone={index % 2 === 0 ? 'muted' : 'default'}
        />
      ))}
    </>
  )
}
