import { describe, expect, it } from 'vitest'
import { WHATSAPP_NUMBER } from '@/data/contact'
import { dictionaries, LOCALES } from '@/data/dictionaries'

const ids = (items: readonly { id: string }[]) => items.map((item) => item.id)

describe.each(LOCALES)('inquiry data (%s)', (locale) => {
  const { inquiry, contactChannels } = dictionaries[locale]

  it('offers 3 to 6 details for every need except unsure', () => {
    for (const need of inquiry.needs) {
      if (need.id === 'unsure') {
        expect(need.details).toHaveLength(0)
        expect(need.question).toBeUndefined()
      } else {
        expect(need.details.length).toBeGreaterThanOrEqual(3)
        expect(need.details.length).toBeLessThanOrEqual(6)
        expect(need.question).toBeTruthy()
      }
    }
  })

  it('uses unique option ids', () => {
    const lists = [
      inquiry.needs,
      inquiry.sizes,
      inquiry.timelines,
      ...inquiry.needs.map((need) => need.details),
    ]
    for (const list of lists) {
      expect(new Set(ids(list)).size).toBe(list.length)
    }
  })

  it('links the whatsapp channel to the owner number with the direct message', () => {
    expect(WHATSAPP_NUMBER).toMatch(/^\d{8,15}$/)
    const href = contactChannels.find((channel) => channel.kind === 'whatsapp')?.href
    const url = new URL(href!)
    expect(url.origin + url.pathname).toBe(`https://wa.me/${WHATSAPP_NUMBER}`)
    expect(url.searchParams.get('text')).toBe(inquiry.directMessage)
  })
})

describe('inquiry data across locales', () => {
  it('uses the same option ids in es and en', () => {
    const shape = (locale: (typeof LOCALES)[number]) => {
      const { needs, sizes, timelines } = dictionaries[locale].inquiry
      return {
        needs: needs.map((need) => [need.id, ids(need.details)]),
        sizes: ids(sizes),
        timelines: ids(timelines),
      }
    }
    expect(shape('en')).toEqual(shape('es'))
  })
})
