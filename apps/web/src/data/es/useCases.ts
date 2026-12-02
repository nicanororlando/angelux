import type { UseCasesCopy } from '@/data/types'

export const useCases: UseCasesCopy = {
  badge: 'Ejemplo ilustrativo',
  note: 'Ejemplos ilustrativos; no representan clientes reales.',
  problemLabel: 'Hoy',
  solutionLabel: 'Con Angelux',
  benefitLabel: 'Beneficio',
  items: [
    {
      serviceId: 'automation',
      title: 'Datos administrativos cargados a mano',
      problem:
        'Se copian datos de facturas y planillas de un lugar a otro, y los errores aparecen tarde.',
      solution: 'Un flujo que toma los datos de origen, los valida y los carga donde corresponde.',
      benefit: 'Menos errores de carga y tiempo del equipo para tareas de más valor.',
    },
    {
      serviceId: 'software',
      title: 'Herramientas que no se hablan entre sí',
      problem:
        'La información vive en planillas, correo y varios sistemas que hay que cruzar a mano.',
      solution: 'Integramos esas herramientas y armamos un panel único con lo que necesitás ver.',
      benefit: 'Una sola vista confiable para decidir sin perseguir datos.',
    },
    {
      serviceId: 'automation',
      title: 'Reportes armados a mano',
      problem: 'Cada cierre implica juntar datos, armar tablas y revisar que todo cierre.',
      solution: 'Reportes que se generan solos desde tus datos y llegan a quien los necesita.',
      benefit: 'Información al día, sin depender de que alguien tenga tiempo de armarla.',
    },
    {
      serviceId: 'ai',
      title: 'Pedidos perdidos en el correo',
      problem:
        'Las consultas llegan por mail y se mezclan, así que algunas se responden tarde o nunca.',
      solution: 'Un asistente que clasifica los mensajes, resume cada pedido y avisa lo urgente.',
      benefit: 'Respuestas más ordenadas y ningún pedido sin atender.',
    },
    {
      serviceId: 'software',
      title: 'Seguimientos que dependen de la memoria',
      problem: 'Los contactos con clientes se recuerdan de memoria o en notas sueltas.',
      solution: 'Un sistema simple que registra cada contacto y recuerda el próximo paso.',
      benefit: 'Seguimiento constante, aunque cambie quién atiende.',
    },
    {
      serviceId: 'consulting',
      title: 'Una idea sin equipo técnico',
      problem:
        'Hay una buena idea para el negocio, pero nadie que sepa traducirla en algo concreto.',
      solution:
        'Te ayudamos a definir el alcance, elegir la tecnología y planificar por dónde empezar.',
      benefit: 'Un plan realista para pasar de la idea a algo que funciona.',
    },
  ],
}
