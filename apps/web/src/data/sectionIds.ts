import type { SectionId } from '@/data/types'

// Shared by both locales so the language switcher can keep the anchor.
export const SECTION_IDS = {
  home: 'home',
  services: 'services',
  process: 'how-we-work',
  useCases: 'use-cases',
  about: 'about',
  faq: 'faq',
  contact: 'contact',
} as const

export const CONTENT_SECTION_IDS = [
  SECTION_IDS.services,
  SECTION_IDS.process,
  SECTION_IDS.useCases,
  SECTION_IDS.about,
  SECTION_IDS.faq,
  SECTION_IDS.contact,
] as const

export const toAnchor = (id: SectionId) => `#${id}`
