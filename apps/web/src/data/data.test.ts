import { describe, expect, it } from 'vitest'
import { dictionaries, LOCALES } from '@/data/dictionaries'
import { CONTENT_SECTION_IDS, SECTION_IDS, toAnchor } from '@/data/sectionIds'

const knownAnchors = Object.values(SECTION_IDS).map(toAnchor)

describe.each(LOCALES)('content data integrity (%s)', (locale) => {
  const { site, navigation, footerNavigation, sectionIntros, contactChannels } =
    dictionaries[locale]

  it('points every navigation item at a known section', () => {
    expect(navigation.length).toBeGreaterThan(0)
    for (const item of [...navigation, ...footerNavigation]) {
      expect(knownAnchors).toContain(item.href)
    }
  })

  it('links the footer to every main section plus contact', () => {
    expect(footerNavigation.map((item) => item.href)).toEqual([
      ...navigation.map((item) => item.href),
      toAnchor(SECTION_IDS.contact),
    ])
  })

  it('points the CTAs at the contact and services sections', () => {
    expect(site.primaryCta.href).toBe(toAnchor(SECTION_IDS.contact))
    expect(site.secondaryCta.href).toBe(toAnchor(SECTION_IDS.services))
  })

  it('provides a complete intro for every content section', () => {
    for (const id of CONTENT_SECTION_IDS) {
      const intro = sectionIntros[id]
      expect(intro.eyebrow.trim()).not.toBe('')
      expect(intro.title.trim()).not.toBe('')
      expect(intro.description.trim()).not.toBe('')
    }
  })

  it('only links contact channels to safe protocols', () => {
    for (const channel of contactChannels) {
      if (channel.href) {
        expect(channel.href).toMatch(/^(https:\/\/|mailto:|tel:)/)
      }
    }
  })

  it('uses the Angelux brand', () => {
    expect(site.name).toBe('Angelux')
  })
})
