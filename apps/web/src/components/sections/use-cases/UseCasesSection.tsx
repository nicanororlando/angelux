import { useMemo } from 'react'
import { UseCaseExplorer } from '@/components/sections/use-cases/UseCaseExplorer'
import { Reveal } from '@/components/ui/Reveal'
import { Section } from '@/components/ui/Section'
import { SECTION_IDS } from '@/data/sectionIds'
import { useCopy } from '@/hooks/useCopy'

export function UseCasesSection() {
  const { useCases, services, sectionIntros } = useCopy()
  const serviceTitles = useMemo(
    () => Object.fromEntries(services.items.map((service) => [service.id, service.title])),
    [services],
  )

  return (
    <Section id={SECTION_IDS.useCases} intro={sectionIntros[SECTION_IDS.useCases]}>
      <Reveal>
        <UseCaseExplorer
          copy={useCases}
          serviceTitles={serviceTitles}
          labelledBy={`${SECTION_IDS.useCases}-title`}
        />
      </Reveal>
      <p className="mt-10 text-center text-sm text-ink-muted">{useCases.note}</p>
    </Section>
  )
}
