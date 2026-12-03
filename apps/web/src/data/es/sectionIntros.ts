import type { ContentSectionId, SectionIntro } from '@/data/types'

export const sectionIntros: Record<ContentSectionId, SectionIntro> = {
  services: {
    eyebrow: 'Soluciones y servicios',
    title: 'Tecnología a la medida de tu negocio',
    description:
      'Desarrollamos software, integramos inteligencia artificial y automatizamos procesos para que tu empresa funcione mejor con menos esfuerzo.',
  },
  'how-we-work': {
    eyebrow: 'Cómo trabajamos',
    title: 'Un proceso simple, de principio a fin',
    description:
      'Descubrimos, analizamos, construimos y optimizamos: cuatro pasos claros para convertir tus desafíos en soluciones que funcionan.',
  },
  'use-cases': {
    eyebrow: 'Casos de uso',
    title: 'Problemas reales que podemos resolver',
    description:
      'Ejemplos ilustrativos de cómo el software, la IA y la automatización pueden simplificar el día a día de una empresa.',
  },
  about: {
    eyebrow: 'Sobre Angelux',
    title: 'La tecnología debe simplificar, no complicar',
    description:
      'Entendemos los problemas reales de cada negocio y aplicamos la tecnología adecuada para resolverlos, con soluciones prácticas, adaptables y de valor medible.',
  },
  faq: {
    eyebrow: 'Preguntas frecuentes',
    title: 'Lo que suelen preguntarnos',
    description: 'Respuestas breves sobre cómo trabajamos, qué necesitás y cómo empezar.',
  },
  contact: {
    eyebrow: 'Contacto',
    title: 'Hablemos de tu próximo paso',
    description:
      'Contanos qué te gustaría simplificar en tu negocio y vamos a explorar juntos la mejor solución.',
  },
}
