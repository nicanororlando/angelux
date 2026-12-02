import { SECTION_IDS, toAnchor } from '@/data/sectionIds'
import type { NavItem } from '@/data/types'

export const navigation: readonly NavItem[] = [
  { label: 'Services', href: toAnchor(SECTION_IDS.services) },
  { label: 'How we work', href: toAnchor(SECTION_IDS.process) },
  { label: 'Use cases', href: toAnchor(SECTION_IDS.useCases) },
  { label: 'About', href: toAnchor(SECTION_IDS.about) },
]

export const footerNavigation: readonly NavItem[] = [
  ...navigation,
  { label: 'FAQ', href: toAnchor(SECTION_IDS.faq) },
  { label: 'Contact', href: toAnchor(SECTION_IDS.contact) },
]
