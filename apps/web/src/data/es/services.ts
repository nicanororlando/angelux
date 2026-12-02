import { SECTION_IDS, toAnchor } from '@/data/sectionIds'
import type { ServicesCopy } from '@/data/types'

export const services: ServicesCopy = {
  items: [
    {
      id: 'software',
      icon: 'code',
      title: 'Desarrollo de software',
      outcome: 'Sitios, aplicaciones y sistemas a medida que se adaptan a cómo trabaja tu empresa.',
      offerings: [
        'Sitios web y páginas de aterrizaje',
        'Aplicaciones web a medida',
        'Paneles de gestión internos',
        'Integraciones con las herramientas que ya usás',
        'Mantenimiento y mejoras continuas',
      ],
    },
    {
      id: 'ai',
      icon: 'sparkles',
      title: 'Inteligencia artificial',
      outcome:
        'Asistentes y análisis que ahorran tiempo en tareas repetitivas y te ayudan a decidir mejor.',
      offerings: [
        'Asistentes para consultas de clientes y del equipo',
        'Clasificación y resumen de documentos',
        'Análisis de datos con IA',
        'Agentes que ejecutan tareas bajo tu supervisión',
      ],
    },
    {
      id: 'automation',
      icon: 'workflow',
      title: 'Automatización de procesos',
      outcome: 'Menos tareas manuales, menos errores y más tiempo para lo que importa.',
      offerings: [
        'Carga y conciliación de datos automática',
        'Flujos de aprobación y avisos',
        'Reportes que se generan solos',
        'Conexión entre planillas, correo y sistemas',
      ],
    },
    {
      id: 'consulting',
      icon: 'compass',
      title: 'Consultoría tecnológica',
      outcome: 'Un diagnóstico claro y un plan realista para modernizar tu operación.',
      offerings: [
        'Relevamiento de procesos y herramientas',
        'Prioridades: qué conviene resolver primero',
        'Hoja de ruta de modernización',
        'Acompañamiento para elegir soluciones',
      ],
    },
  ],
  cta: { label: 'Contanos tu caso', href: toAnchor(SECTION_IDS.contact) },
}
