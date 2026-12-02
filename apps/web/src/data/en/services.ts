import { SECTION_IDS, toAnchor } from '@/data/sectionIds'
import type { ServicesCopy } from '@/data/types'

export const services: ServicesCopy = {
  items: [
    {
      id: 'software',
      icon: 'code',
      title: 'Software development',
      outcome: 'Custom websites, apps, and systems that fit the way your company works.',
      offerings: [
        'Websites and landing pages',
        'Custom web applications',
        'Internal management dashboards',
        'Integrations with the tools you already use',
        'Ongoing maintenance and improvements',
      ],
    },
    {
      id: 'ai',
      icon: 'sparkles',
      title: 'Artificial intelligence',
      outcome:
        'Assistants and analysis that save time on repetitive work and help you decide better.',
      offerings: [
        'Assistants for customer and team questions',
        'Document classification and summaries',
        'Data analysis with AI',
        'Agents that run tasks under your supervision',
      ],
    },
    {
      id: 'automation',
      icon: 'workflow',
      title: 'Process automation',
      outcome: 'Less manual work, fewer mistakes, and more time for what matters.',
      offerings: [
        'Automatic data entry and reconciliation',
        'Approval flows and notifications',
        'Reports that build themselves',
        'Connections between spreadsheets, email, and systems',
      ],
    },
    {
      id: 'consulting',
      icon: 'compass',
      title: 'Technology consulting',
      outcome: 'A clear diagnosis and a realistic plan to modernize your operation.',
      offerings: [
        'Review of your processes and tools',
        'Priorities: what to solve first',
        'A modernization roadmap',
        'Guidance on choosing solutions',
      ],
    },
  ],
  cta: { label: 'Tell us your case', href: toAnchor(SECTION_IDS.contact) },
}
