import { SECTION_IDS, toAnchor } from '@/data/sectionIds'
import type { SiteInfo } from '@/data/types'

export const site: SiteInfo = {
  name: 'Angelux',
  message: 'We make the complex simple.',
  slogan: 'Less complexity. More business.',
  description:
    'Angelux uses software, artificial intelligence, and automation to help companies work smarter, simplify their operations, and grow.',
  legal: 'All rights reserved.',
  primaryCta: { label: "Let's talk", href: toAnchor(SECTION_IDS.contact) },
  secondaryCta: { label: 'See services', href: toAnchor(SECTION_IDS.services) },
}
