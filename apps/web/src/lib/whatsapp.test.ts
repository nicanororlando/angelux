import { describe, expect, it } from 'vitest'
import { buildWhatsAppUrl } from '@/lib/whatsapp'

describe('buildWhatsAppUrl', () => {
  it('builds a wa.me link with the encoded message', () => {
    expect(buildWhatsAppUrl('5493435074655', 'Hola')).toBe('https://wa.me/5493435074655?text=Hola')
  })

  it.each(['árbol ñandú', '¿cómo?', 'a & b', '#1', 'uno\ndos', '🚀', '"<script>"'])(
    'encodes %j so it cannot change the URL',
    (message) => {
      const url = new URL(buildWhatsAppUrl('5493435074655', message))
      expect(url.pathname).toBe('/5493435074655')
      expect(url.hash).toBe('')
      expect([...url.searchParams.keys()]).toEqual(['text'])
      expect(url.searchParams.get('text')).toBe(message)
    },
  )

  it.each(['', '+5493435074655', '54 9 343', '1234567', '1234567890123456', '54934350746a5'])(
    'rejects the number %j',
    (number) => {
      expect(() => buildWhatsAppUrl(number, 'Hola')).toThrow()
    },
  )
})
