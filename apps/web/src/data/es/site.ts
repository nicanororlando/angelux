import { SECTION_IDS, toAnchor } from '@/data/sectionIds'
import type { SiteInfo } from '@/data/types'

export const site: SiteInfo = {
  name: 'Angelux',
  message: 'Hacemos simple lo complejo.',
  slogan: 'Menos complejidad. Más negocio.',
  description:
    'Angelux usa software, inteligencia artificial y automatización para ayudar a las empresas a trabajar de forma más inteligente, simplificar sus operaciones y crecer.',
  legal: 'Todos los derechos reservados.',
  primaryCta: { label: 'Hablemos', href: toAnchor(SECTION_IDS.contact) },
  secondaryCta: { label: 'Ver servicios', href: toAnchor(SECTION_IDS.services) },
}
