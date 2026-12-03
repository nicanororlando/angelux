import { Heading } from '@/components/ui/Heading'
import { Reveal } from '@/components/ui/Reveal'
import { Section } from '@/components/ui/Section'
import { SECTION_IDS } from '@/data/sectionIds'
import { useCopy } from '@/hooks/useCopy'

function TextBlock({ title, paragraphs }: { title: string; paragraphs: readonly string[] }) {
  return (
    <div className="flex flex-col gap-3">
      <Heading level={3} size="subtitle" className="text-ink">
        {title}
      </Heading>
      {paragraphs.map((paragraph) => (
        <p key={paragraph} className="text-ink-muted">
          {paragraph}
        </p>
      ))}
    </div>
  )
}

export function AboutSection() {
  const { about, sectionIntros } = useCopy()

  return (
    <Section id={SECTION_IDS.about} intro={sectionIntros.about} tone="muted">
      <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
        <Reveal className="flex flex-col gap-8">
          <TextBlock title={about.philosophyTitle} paragraphs={about.philosophy} />
          <TextBlock title={about.approachTitle} paragraphs={about.approach} />
        </Reveal>
        <Reveal delay={1} className="flex flex-col gap-4">
          <Heading level={3} size="subtitle" className="text-ink">
            {about.valuesTitle}
          </Heading>
          <ul className="flex flex-col divide-y divide-border">
            {about.values.map((value) => (
              <li key={value.id} className="flex flex-col gap-1 py-4 first:pt-0">
                <span className="font-semibold text-card text-ink">{value.title}</span>
                <span className="text-ink-muted">{value.description}</span>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </Section>
  )
}
