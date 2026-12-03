import { ArrowRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { HeroVisual } from '@/components/sections/hero/HeroVisual'
import { Button } from '@/components/ui/Button'
import { GlowPanel } from '@/components/ui/GlowPanel'
import { Reveal } from '@/components/ui/Reveal'
import { Heading } from '@/components/ui/Heading'
import { SECTION_IDS } from '@/data/sectionIds'
import { useCopy } from '@/hooks/useCopy'

const HERO_TITLE_ID = `${SECTION_IDS.home}-title`

type HeroProps = {
  /** Replaces the default primary CTA link (the home page passes the guided inquiry form). */
  primaryAction?: ReactNode
}

export function Hero({ primaryAction }: HeroProps) {
  const { site } = useCopy()

  return (
    <section id={SECTION_IDS.home} aria-labelledby={HERO_TITLE_ID} className="px-3 pt-3 sm:px-4">
      <GlowPanel className="mx-auto max-w-wide scroll-recede px-6 py-20 sm:py-28 lg:py-32">
        <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1.4fr_1fr]">
          <Reveal className="flex flex-col items-center gap-6 text-center lg:items-start lg:text-left">
            <p className="font-mono text-eyebrow text-lime uppercase">{site.slogan}</p>
            <Heading level={1} id={HERO_TITLE_ID}>
              {site.message}
            </Heading>
            <p className="max-w-[60ch] text-lead text-white/80">{site.description}</p>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              {primaryAction ?? (
                <Button
                  href={site.primaryCta.href}
                  variant="lime"
                  size="lg"
                  icon={<ArrowRight size={18} />}
                >
                  {site.primaryCta.label}
                </Button>
              )}
              <Button href={site.secondaryCta.href} variant="glass" size="lg">
                {site.secondaryCta.label}
              </Button>
            </div>
          </Reveal>
          <Reveal delay={1} className="hidden w-full max-w-sm justify-self-center lg:block">
            <HeroVisual className="w-full" />
          </Reveal>
        </div>
      </GlowPanel>
    </section>
  )
}
