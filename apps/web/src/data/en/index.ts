import { contactChannels } from '@/data/en/contactChannels'
import { footerNavigation, navigation } from '@/data/en/navigation'
import { notFound } from '@/data/en/notFound'
import { inquiry } from '@/data/en/inquiry'
import { services } from '@/data/en/services'
import { howWeWork } from '@/data/en/process'
import { useCases } from '@/data/en/useCases'
import { about } from '@/data/en/about'
import { faq } from '@/data/en/faq'
import { sectionIntros } from '@/data/en/sectionIntros'
import { seo } from '@/data/en/seo'
import { site } from '@/data/en/site'
import { uiLabels } from '@/data/en/uiLabels'
import type { Dictionary } from '@/data/types'

export const en: Dictionary = {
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
