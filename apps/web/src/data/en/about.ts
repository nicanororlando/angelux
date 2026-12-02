import type { AboutCopy } from '@/data/types'

export const about: AboutCopy = {
  philosophyTitle: 'Our philosophy',
  philosophy: [
    'Technology should simplify, not complicate. If a solution adds steps, dependencies, or concepts your team does not need, it is not the solution yet.',
    'That is why we speak plainly, avoid jargon, and explain every decision.',
  ],
  approachTitle: 'How we do it',
  approach: [
    'We start from your problem, not from a tool. We choose the technology that solves what you need, build it in stages, and adjust it with real use.',
    'We work with companies of every size, including those just starting to modernize.',
  ],
  valuesTitle: 'What guides us',
  values: [
    {
      id: 'simplicity',
      title: 'Simplicity',
      description: 'Solutions that are easy to understand, use, and maintain.',
    },
    {
      id: 'practicality',
      title: 'Practicality',
      description: 'We solve what matters today, without building more than needed.',
    },
    {
      id: 'adaptability',
      title: 'Adaptability',
      description:
        'Every business is different: the solution adapts to you, not the other way around.',
    },
    {
      id: 'measurable-value',
      title: 'Measurable value',
      description: 'From the start, we define how we will know it worked.',
    },
  ],
}
