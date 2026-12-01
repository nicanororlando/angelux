import { contactChannels } from '@/data/en/contactChannels'
import { footerNavigation, navigation } from '@/data/en/navigation'
import { notFound } from '@/data/en/notFound'
import { services } from '@/data/en/services'
import { howWeWork } from '@/data/en/process'
import { useCases } from '@/data/en/useCases'
import { sectionIntros } from '@/data/en/sectionIntros'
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
  sectionIntros,
  contactChannels,
  uiLabels,
  notFound,
}
