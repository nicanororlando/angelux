import type { ContentSectionId, SectionIntro } from '@/data/types'

export const sectionIntros: Record<ContentSectionId, SectionIntro> = {
  services: {
    eyebrow: 'Solutions and services',
    title: 'Technology tailored to your business',
    description:
      'We build software, integrate artificial intelligence, and automate processes so your company runs better with less effort.',
  },
  'how-we-work': {
    eyebrow: 'How we work',
    title: 'A simple process, from start to finish',
    description:
      'We discover, analyze, build, and optimize: four clear steps to turn your challenges into solutions that work.',
  },
  'use-cases': {
    eyebrow: 'Use cases',
    title: 'Real problems we can solve',
    description:
      "Illustrative examples of how software, AI, and automation can simplify a company's day-to-day work.",
  },
  about: {
    eyebrow: 'About Angelux',
    title: 'Technology should simplify, not complicate',
    description:
      'We understand the real problems of each business and apply the right technology to solve them, with practical, adaptable solutions that deliver measurable value.',
  },
  faq: {
    eyebrow: 'FAQ',
    title: 'What people usually ask us',
    description: 'Short answers about how we work, what you need, and how to get started.',
  },
  contact: {
    eyebrow: 'Contact',
    title: "Let's talk about your next step",
    description:
      "Tell us what you'd like to simplify in your business and we'll explore the best solution together.",
  },
}
