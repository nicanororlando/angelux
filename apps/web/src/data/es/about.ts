import type { AboutCopy } from '@/data/types'

export const about: AboutCopy = {
  philosophyTitle: 'Nuestra filosofía',
  philosophy: [
    'La tecnología tiene que simplificar, no complicar. Si una solución agrega pasos, dependencias o conceptos que tu equipo no necesita, todavía no es la solución.',
    'Por eso hablamos claro, evitamos la jerga y te explicamos cada decisión.',
  ],
  approachTitle: 'Cómo lo hacemos',
  approach: [
    'Partimos de tu problema, no de una herramienta. Elegimos la tecnología que resuelve lo que necesitás, la construimos por etapas y la ajustamos con el uso real.',
    'Trabajamos con empresas de todos los tamaños, también con quienes recién empiezan a modernizarse.',
  ],
  valuesTitle: 'Lo que nos guía',
  values: [
    {
      id: 'simplicity',
      title: 'Simplicidad',
      description: 'Soluciones fáciles de entender, de usar y de mantener.',
    },
    {
      id: 'practicality',
      title: 'Practicidad',
      description: 'Resolvemos lo que importa hoy, sin construir de más.',
    },
    {
      id: 'adaptability',
      title: 'Adaptabilidad',
      description: 'Cada negocio es distinto: la solución se adapta a vos, no al revés.',
    },
    {
      id: 'measurable-value',
      title: 'Valor medible',
      description: 'Definimos desde el inicio cómo vamos a saber que funcionó.',
    },
  ],
}
