import { SECTION_IDS, toAnchor } from '@/data/sectionIds'
import type { NavItem } from '@/data/types'

export const navigation: readonly NavItem[] = [
  { label: 'Servicios', href: toAnchor(SECTION_IDS.services) },
  { label: 'Cómo trabajamos', href: toAnchor(SECTION_IDS.process) },
  { label: 'Casos de uso', href: toAnchor(SECTION_IDS.useCases) },
  { label: 'Nosotros', href: toAnchor(SECTION_IDS.about) },
]

export const footerNavigation: readonly NavItem[] = [
  ...navigation,
  { label: 'Preguntas frecuentes', href: toAnchor(SECTION_IDS.faq) },
  { label: 'Contacto', href: toAnchor(SECTION_IDS.contact) },
]
