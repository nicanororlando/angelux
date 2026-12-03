import { describe, expect, it } from 'vitest'
import { buildInquiryMessage } from '@/components/sections/hero/inquiry/buildInquiryMessage'
import type { InquiryAnswers } from '@/components/sections/hero/inquiry/inquiryReducer'
import { dictionaries } from '@/data/dictionaries'

const answers: InquiryAnswers = {
  need: 'automate',
  details: ['billing', 'sales'],
  size: '2-10',
  timeline: 'asap',
  name: '',
  note: '',
}

const lines = (overrides: Partial<InquiryAnswers> = {}, locale: 'es' | 'en' = 'es') =>
  buildInquiryMessage({ ...answers, ...overrides }, dictionaries[locale].inquiry).split('\n')

describe('buildInquiryMessage', () => {
  it('lists the details in option order, without optional parts (es)', () => {
    expect(lines()).toEqual([
      'Hola Angelux.',
      'Necesito: Automatizar procesos (Ventas y seguimiento, Facturación y cobros).',
      'Equipo: 2 a 10 personas. Plazo: Lo antes posible.',
    ])
  })

  it('adds the name and note (en)', () => {
    expect(lines({ name: 'Ana', note: 'Call me' }, 'en')).toEqual([
      "Hi Angelux, I'm Ana.",
      'I need: Automate processes (Sales and follow-up, Invoicing and payments).',
      'Team: 2 to 10 people. Timeline: As soon as possible.',
      'Call me',
    ])
  })

  it('omits the parentheses when there are no details', () => {
    expect(lines({ need: 'unsure', details: [] })[1]).toBe('Necesito: Todavía no sé.')
  })

  it('trims and collapses whitespace and line breaks in name and note', () => {
    const result = lines({ name: '  Ana \n  María ', note: ' uno\r\n\ndos\t tres ' })
    expect(result).toHaveLength(4)
    expect(result[0]).toBe('Hola Angelux, soy Ana María.')
    expect(result[3]).toBe('uno dos tres')
  })

  it('ignores blank optional parts', () => {
    const result = lines({ name: '   ', note: '\n' })
    expect(result).toHaveLength(3)
    expect(result[0]).toBe('Hola Angelux.')
  })

  it('never cuts an emoji in half, which would break the link', () => {
    const [greeting] = lines({ name: `${'n'.repeat(59)}🚀` })
    expect(greeting).toBe(`Hola Angelux, soy ${'n'.repeat(59)}.`)
  })

  it('bounds the name and note, and keeps replacement patterns literal', () => {
    expect(lines({ name: '$&{need}' })[0]).toBe('Hola Angelux, soy $&{need}.')
    expect(lines({ note: 'x'.repeat(500) })[3]).toHaveLength(280)
    expect(lines({ name: 'n'.repeat(100) })[0]).toBe(`Hola Angelux, soy ${'n'.repeat(60)}.`)
  })
})
