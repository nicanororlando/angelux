import type { ProcessCopy } from '@/data/types'

export const howWeWork: ProcessCopy = {
  deliverableLabel: 'Qué te llevás',
  steps: [
    {
      id: 'discover',
      title: 'Descubrir',
      description:
        'Escuchamos tu negocio: cómo trabajás hoy, dónde se traba el día a día y qué querés lograr.',
      deliverable: 'Un resumen claro del punto de partida y los objetivos.',
    },
    {
      id: 'analyze',
      title: 'Analizar',
      description:
        'Revisamos procesos, herramientas y datos para encontrar qué conviene resolver primero y con qué.',
      deliverable: 'Una propuesta priorizada, con alcance y siguientes pasos.',
    },
    {
      id: 'build',
      title: 'Construir',
      description:
        'Desarrollamos la solución por etapas, mostrando avances para que puedas ajustar el rumbo a tiempo.',
      deliverable: 'Una solución funcionando, probada y lista para usar.',
    },
    {
      id: 'optimize',
      title: 'Optimizar',
      description:
        'Medimos cómo funciona en el uso real, la mejoramos y acompañamos a tu equipo para que la aproveche.',
      deliverable: 'Mejoras continuas y un equipo que sabe usar la solución.',
    },
  ],
}
