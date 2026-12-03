import { PageMeta } from '@/components/seo/PageMeta'
import { homePath } from '@/app/locale/paths'
import { AboutSection } from '@/components/sections/about/AboutSection'
import { ContactChannels } from '@/components/sections/contact/ContactChannels'
import { FaqSection } from '@/components/sections/faq/FaqSection'
import { Hero } from '@/components/sections/hero/Hero'
import { InquiryDialog } from '@/components/sections/hero/inquiry/InquiryDialog'
import { HowWeWorkSection } from '@/components/sections/how-we-work/HowWeWorkSection'
import { ServicesSection } from '@/components/sections/services/ServicesSection'
import { UseCasesSection } from '@/components/sections/use-cases/UseCasesSection'
import { Section } from '@/components/ui/Section'
import { SECTION_IDS } from '@/data/sectionIds'
import { useCopy } from '@/hooks/useCopy'

const HOME_PATHS = { es: homePath('es'), en: homePath('en') }

export function HomePage() {
  const { sectionIntros, seo } = useCopy()

  return (
    <>
      <PageMeta title={seo.home.title} description={seo.home.description} paths={HOME_PATHS} />
      <Hero primaryAction={<InquiryDialog />} />
      <ServicesSection />
      <HowWeWorkSection />
      <UseCasesSection />
      <AboutSection />
      <FaqSection />
      {/* The contact form arrives with its own spec; until then the section shows its intro. */}
      <Section id={SECTION_IDS.contact} intro={sectionIntros.contact} tone="muted">
        <ContactChannels />
      </Section>
    </>
  )
}
