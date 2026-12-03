import { Badge } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import { Heading } from '@/components/ui/Heading'
import { Reveal } from '@/components/ui/Reveal'
import { Section } from '@/components/ui/Section'
import { SECTION_IDS } from '@/data/sectionIds'
import type { UseCase, UseCasesCopy } from '@/data/types'
import { useCopy } from '@/hooks/useCopy'

function UseCaseCard({ item, copy }: { item: UseCase; copy: UseCasesCopy }) {
  return (
    <Card as="article" className="flex h-full flex-col gap-4">
      <Badge tone="neutral" className="self-start">
        {copy.badge}
      </Badge>
      <Heading level={3} size="card" className="text-ink">
        {item.title}
      </Heading>
      <dl className="flex flex-col gap-3 text-sm">
        <div>
          <dt className="font-mono text-eyebrow text-ink-subtle uppercase">{copy.problemLabel}</dt>
          <dd className="text-ink-muted">{item.problem}</dd>
        </div>
        <div>
          <dt className="font-mono text-eyebrow text-primary uppercase">{copy.solutionLabel}</dt>
          <dd className="text-ink">{item.solution}</dd>
        </div>
        <div>
          <dt className="font-mono text-eyebrow text-ink-subtle uppercase">{copy.benefitLabel}</dt>
          <dd className="text-ink-muted">{item.benefit}</dd>
        </div>
      </dl>
    </Card>
  )
}

export function UseCasesSection() {
  const { useCases, sectionIntros } = useCopy()

  return (
    <Section id={SECTION_IDS.useCases} intro={sectionIntros[SECTION_IDS.useCases]}>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {useCases.items.map((item, index) => (
          <Reveal key={item.title} delay={index % 3} className="h-full">
            <UseCaseCard item={item} copy={useCases} />
          </Reveal>
        ))}
      </div>
      <p className="mt-10 text-center text-sm text-ink-muted">{useCases.note}</p>
    </Section>
  )
}
