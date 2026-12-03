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
      <ol data-flow="" className="grid gap-6 lg:grid-cols-4">
        {process.steps.map((step, index) => (
          <Reveal as="li" key={step.id} delay={index} className="flex flex-col gap-4">
            {/* The ordered list already gives the position; the number and the connector are decoration. */}
            <div aria-hidden="true" className="relative flex justify-center">
              <span className="relative z-10 inline-flex size-10 reveal-pop items-center justify-center rounded-full bg-lime font-mono text-sm font-semibold text-lime-foreground">
                {index + 1}
              </span>
              {/* From this circle's center to the next one's: the card width plus the grid gap (gap-6). */}
              {index < process.steps.length - 1 && (
                <span className="absolute top-1/2 left-1/2 hidden h-0.5 w-[calc(100%+--spacing(6))] -translate-y-1/2 overflow-hidden lg:block">
                  <span className="absolute inset-y-0 right-0 -left-2 dash-run" />
                </span>
              )}
            </div>
            <Card variant="interactive" className="flex flex-1 flex-col gap-3">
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
          </Reveal>
        ))}
      </ol>
    </Section>
  )
}
