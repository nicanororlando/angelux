import type { CONTENT_SECTION_IDS, SECTION_IDS } from '@/data/sectionIds'

export type Locale = 'es' | 'en'

export type SectionId = (typeof SECTION_IDS)[keyof typeof SECTION_IDS]

export type ContentSectionId = (typeof CONTENT_SECTION_IDS)[number]

export type Link = {
  label: string
  href: string
}

export type NavItem = Link

export type CallToAction = Link

export type SectionIntro = {
  eyebrow: string
  title: string
  description: string
}

export type ContactChannelKind = 'whatsapp' | 'email' | 'linkedin' | 'instagram'

export type ContactChannel = {
  kind: ContactChannelKind
  label: string
  /** Left undefined until the channel is live; unset channels are not rendered. */
  href?: string
}

export type SiteInfo = {
  name: string
  message: string
  slogan: string
  description: string
  legal: string
  primaryCta: CallToAction
  secondaryCta: CallToAction
}

export type UiLabels = {
  skipToContent: string
  mainNavigation: string
  footerNavigation: string
  openMenu: string
  closeMenu: string
  mobileMenu: string
  homeLink: string
  contactChannels: string
  darkTheme: string
  language: string
  languageNames: Record<Locale, string>
}

export type NotFoundCopy = {
  title: string
  description: string
  homeLink: string
}

export type PageSeo = {
  /** Full `<title>`, brand included. */
  title: string
  description: string
}

export type SeoCopy = {
  /** Open Graph locale, such as `es_AR`. */
  ogLocale: string
  home: PageSeo
  /** Not indexed, so it only needs a title. */
  notFound: Pick<PageSeo, 'title'>
}

export type ServiceIcon = 'code' | 'sparkles' | 'workflow' | 'compass'

export type ServiceItem = {
  id: string
  icon: ServiceIcon
  title: string
  outcome: string
  /** 3 to 5 concrete things the service covers. */
  offerings: readonly string[]
}

export type ServicesCopy = {
  items: readonly ServiceItem[]
  cta: CallToAction
}

export type ProcessStep = {
  id: string
  title: string
  description: string
  deliverable: string
}

export type ProcessCopy = {
  deliverableLabel: string
  steps: readonly ProcessStep[]
}

export type UseCase = {
  /** Id of the service (in `services.items`) this example belongs to. */
  serviceId: string
  title: string
  problem: string
  solution: string
  benefit: string
}

export type UseCasesCopy = {
  badge: string
  note: string
  problemLabel: string
  solutionLabel: string
  benefitLabel: string
  items: readonly UseCase[]
}

export type AboutValue = {
  id: string
  title: string
  description: string
}

export type AboutCopy = {
  philosophyTitle: string
  philosophy: readonly string[]
  approachTitle: string
  approach: readonly string[]
  valuesTitle: string
  values: readonly AboutValue[]
}

export type FaqItem = {
  id: string
  question: string
  answer: string
}

export type FaqCopy = {
  items: readonly FaqItem[]
}

export type InquiryOption = {
  id: string
  label: string
}

export type InquiryNeedId =
  'automate' | 'improve' | 'sell-online' | 'custom-software' | 'ai-assistant' | 'unsure'

export type InquiryNeed = InquiryOption & {
  id: InquiryNeedId
  /** Follow-up question; absent for `unsure`, which skips that step. */
  question?: string
  details: readonly InquiryOption[]
}

export type InquiryCopy = {
  openLabel: string
  title: string
  closeLabel: string
  /** `{current}` and `{total}` are replaced. */
  progress: string
  progressLabel: string
  back: string
  continue: string
  restart: string
  send: string
  newTabHint: string
  direct: string
  directMessage: string
  needQuestion: string
  needs: readonly InquiryNeed[]
  detailsHint: string
  detailsError: string
  sizeQuestion: string
  sizes: readonly InquiryOption[]
  timelineQuestion: string
  timelines: readonly InquiryOption[]
  finalQuestion: string
  nameLabel: string
  noteLabel: string
  previewLabel: string
  /** `{name}`, `{need}`, `{size}`, and `{timeline}` are replaced. */
  message: {
    greeting: string
    greetingWithName: string
    need: string
    team: string
    timeline: string
  }
}

export type Dictionary = {
  site: SiteInfo
  navigation: readonly NavItem[]
  footerNavigation: readonly NavItem[]
  services: ServicesCopy
  process: ProcessCopy
  useCases: UseCasesCopy
  about: AboutCopy
  faq: FaqCopy
  sectionIntros: Record<ContentSectionId, SectionIntro>
  contactChannels: readonly ContactChannel[]
  uiLabels: UiLabels
  notFound: NotFoundCopy
  inquiry: InquiryCopy
  seo: SeoCopy
}
