import { Card } from '@/components/ui/Card'
import { Heading } from '@/components/ui/Heading'
import { Reveal } from '@/components/ui/Reveal'
import { Section } from '@/components/ui/Section'
import { SECTION_IDS } from '@/data/sectionIds'
import { useCopy } from '@/hooks/useCopy'

export function HowWeWorkSection() {
  const { process, sectionIntros } = useCopy()

  return (
    <Section id={SECTION_IDS.process} intro={sectionIntros[SECTION_IDS.process]} tone="muted">
      <ol className="grid gap-6 lg:grid-cols-4">
        {process.steps.map((step, index) => (
          <Reveal as="li" key={step.id} delay={index} className="relative">
            <Card className="flex h-full flex-col gap-3">
              <span aria-hidden="true" className="font-mono text-eyebrow text-primary">
                {String(index + 1).padStart(2, '0')}
              </span>
              <Heading level={3} size="card" className="text-ink">
                {step.title}
              </Heading>
              <p className="text-ink-muted">{step.description}</p>
              <p className="mt-auto border-t border-border pt-4 text-sm text-ink">
                <span className="block font-mono text-eyebrow text-ink-subtle uppercase">
                  {process.deliverableLabel}
                </span>
                {step.deliverable}
              </p>
            </Card>
            {index < process.steps.length - 1 && (
              <span
                aria-hidden="true"
                className="absolute top-1/2 -right-6 hidden h-px w-6 bg-border-strong lg:block"
              />
            )}
          </Reveal>
        ))}
      </ol>
    </Section>
  )
}
