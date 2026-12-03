import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/shadcn/accordion'
import { Reveal } from '@/components/ui/Reveal'
import { Section } from '@/components/ui/Section'
import { SECTION_IDS } from '@/data/sectionIds'
import { useCopy } from '@/hooks/useCopy'

export function FaqSection() {
  const { faq, sectionIntros } = useCopy()

  return (
    <Section id={SECTION_IDS.faq} intro={sectionIntros.faq} containerSize="default">
      <Reveal>
        <Accordion type="multiple" className="mx-auto max-w-3xl border-y border-border">
          {faq.items.map((item) => (
            <AccordionItem key={item.id} value={item.id}>
              <AccordionTrigger headerClassName="text-card text-ink">
                {item.question}
              </AccordionTrigger>
              <AccordionContent className="text-ink-muted">{item.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </Reveal>
    </Section>
  )
}
