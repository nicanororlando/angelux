import type { UseCasesCopy } from '@/data/types'

export const useCases: UseCasesCopy = {
  badge: 'Illustrative example',
  note: 'Illustrative examples; they do not represent real clients.',
  problemLabel: 'Today',
  solutionLabel: 'With Angelux',
  benefitLabel: 'Benefit',
  items: [
    {
      serviceId: 'automation',
      title: 'Admin data copied by hand',
      problem:
        'Data from invoices and spreadsheets is copied from place to place, and mistakes show up late.',
      solution: 'A flow that takes the source data, validates it, and enters it where it belongs.',
      benefit: 'Fewer data-entry mistakes and more team time for higher-value work.',
    },
    {
      serviceId: 'software',
      title: 'Tools that do not talk to each other',
      problem:
        'Information lives in spreadsheets, email, and several systems that have to be cross-checked by hand.',
      solution: 'We connect those tools and build a single dashboard with what you need to see.',
      benefit: 'One reliable view to decide without chasing data.',
    },
    {
      serviceId: 'automation',
      title: 'Reports built by hand',
      problem:
        'Every close means gathering data, building tables, and checking that everything adds up.',
      solution:
        'Reports that generate themselves from your data and reach the people who need them.',
      benefit: 'Up-to-date information, without waiting for someone to have time to build it.',
    },
    {
      serviceId: 'ai',
      title: 'Requests lost in email',
      problem: 'Inquiries arrive by email and pile up, so some get answered late or never.',
      solution:
        'An assistant that sorts messages, summarizes each request, and flags what is urgent.',
      benefit: 'More orderly replies and no request left unattended.',
    },
    {
      serviceId: 'software',
      title: 'Follow-ups that rely on memory',
      problem: 'Customer contacts are remembered from memory or kept in scattered notes.',
      solution: 'A simple system that logs every contact and reminds you of the next step.',
      benefit: 'Consistent follow-up, even when the person handling it changes.',
    },
    {
      serviceId: 'consulting',
      title: 'An idea without a tech team',
      problem:
        'There is a good idea for the business, but nobody who can turn it into something concrete.',
      solution: 'We help you define the scope, choose the technology, and plan where to start.',
      benefit: 'A realistic plan to go from idea to something that works.',
    },
  ],
}
