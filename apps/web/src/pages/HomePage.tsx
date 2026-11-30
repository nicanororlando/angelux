import { ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { GlowPanel } from '@/components/ui/GlowPanel'
import { Section } from '@/components/ui/Section'
import { CONTENT_SECTION_IDS, SECTION_IDS } from '@/data/sectionIds'
import { useCopy } from '@/hooks/useCopy'

const HOME_TITLE_ID = `${SECTION_IDS.home}-title`

// Temporary intro panel; a later spec replaces it with the full hero section.
function IntroPanel() {
  const { site } = useCopy()

  return (
    <section id={SECTION_IDS.home} aria-labelledby={HOME_TITLE_ID} className="px-3 pt-3 sm:px-4">
      <GlowPanel className="mx-auto max-w-wide px-6 py-20 sm:py-28 lg:py-32">
        <div className="mx-auto flex max-w-4xl flex-col items-center gap-6 text-center">
          <p className="font-mono text-eyebrow text-lime uppercase">{site.slogan}</p>
          <h1 id={HOME_TITLE_ID} className="text-display">
            {site.message}
          </h1>
          <p className="max-w-[60ch] text-lead text-white/80">{site.description}</p>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <Button
              href={site.primaryCta.href}
              variant="lime"
              size="lg"
              icon={<ArrowRight size={18} />}
            >
              {site.primaryCta.label}
            </Button>
            <Button href={site.secondaryCta.href} variant="glass" size="lg">
              {site.secondaryCta.label}
            </Button>
          </div>
        </div>
      </GlowPanel>
    </section>
  )
}

export function HomePage() {
  const { sectionIntros } = useCopy()

  return (
    <>
      <IntroPanel />
      {CONTENT_SECTION_IDS.map((id, index) => (
        <Section
          key={id}
          id={id}
          intro={sectionIntros[id]}
          tone={index % 2 === 1 ? 'muted' : 'default'}
        />
      ))}
    </>
  )
}
