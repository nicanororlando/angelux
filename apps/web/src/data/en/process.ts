import type { ProcessCopy } from '@/data/types'

export const howWeWork: ProcessCopy = {
  deliverableLabel: 'What you get',
  steps: [
    {
      id: 'discover',
      title: 'Discover',
      description:
        'We listen to your business: how you work today, where the day-to-day gets stuck, and what you want to achieve.',
      deliverable: 'A clear summary of the starting point and the goals.',
    },
    {
      id: 'analyze',
      title: 'Analyze',
      description:
        'We review processes, tools, and data to find what is worth solving first, and how.',
      deliverable: 'A prioritized proposal with scope and next steps.',
    },
    {
      id: 'build',
      title: 'Build',
      description:
        'We develop the solution in stages and show progress along the way, so you can steer in time.',
      deliverable: 'A working, tested solution that is ready to use.',
    },
    {
      id: 'optimize',
      title: 'Optimize',
      description:
        'We measure how it performs in real use, improve it, and help your team get the most out of it.',
      deliverable: 'Continuous improvements and a team that knows the solution.',
    },
  ],
}
