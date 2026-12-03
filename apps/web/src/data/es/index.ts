import { contactChannels } from '@/data/es/contactChannels'
import { footerNavigation, navigation } from '@/data/es/navigation'
import { notFound } from '@/data/es/notFound'
import { inquiry } from '@/data/es/inquiry'
import { services } from '@/data/es/services'
import { howWeWork } from '@/data/es/process'
import { useCases } from '@/data/es/useCases'
import { about } from '@/data/es/about'
import { faq } from '@/data/es/faq'
import { sectionIntros } from '@/data/es/sectionIntros'
import { seo } from '@/data/es/seo'
import { site } from '@/data/es/site'
import { uiLabels } from '@/data/es/uiLabels'
import type { Dictionary } from '@/data/types'

export const es: Dictionary = {
  site,
  navigation,
  footerNavigation,
  services,
  process: howWeWork,
  useCases,
  about,
  faq,
  sectionIntros,
  contactChannels,
  uiLabels,
  notFound,
  inquiry,
  seo,
}
