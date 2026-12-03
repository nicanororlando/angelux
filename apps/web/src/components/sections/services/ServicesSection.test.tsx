import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { LocaleProvider } from '@/app/locale/LocaleProvider'
import { ServicesSection } from '@/components/sections/services/ServicesSection'
import { dictionaries, LOCALES } from '@/data/dictionaries'

describe.each(LOCALES)('services data and section (%s)', (locale) => {
  const { services, sectionIntros } = dictionaries[locale]
  const renderSection = () =>
    render(
      <LocaleProvider locale={locale}>
        <ServicesSection />
      </LocaleProvider>,
    )

  it('has 4 services with unique ids and 3-5 offerings', () => {
    expect(services.items).toHaveLength(4)
    expect(new Set(services.items.map((s) => s.id)).size).toBe(4)
    for (const item of services.items) {
      expect(item.offerings.length).toBeGreaterThanOrEqual(3)
      expect(item.offerings.length).toBeLessThanOrEqual(5)
    }
  })

  it('renders the intro, one article per service with its offerings, and the CTA', () => {
    renderSection()
    expect(screen.getByRole('region', { name: sectionIntros.services.title })).toBeInTheDocument()
    for (const item of services.items) {
      const card = screen.getByRole('heading', { level: 3, name: item.title }).closest('article')!
      expect(within(card).getAllByRole('listitem')).toHaveLength(item.offerings.length)
    }
    expect(screen.getByRole('link', { name: services.cta.label })).toHaveAttribute(
      'href',
      services.cta.href,
    )
  })

  it('gives every service a decorative illustration on its own tint', () => {
    renderSection()
    const tints = services.items.map((item) => {
      const card = screen.getByRole('heading', { level: 3, name: item.title }).closest('article')!
      const visual = card.querySelector(':scope > [aria-hidden="true"]:not(.pointer-events-none)')!
      expect(visual).toBeInTheDocument()
      expect(visual).toHaveTextContent('')
      return [...visual.classList].find((name) => name.endsWith('-soft'))
    })
    expect(new Set(tints).size).toBe(services.items.length)
  })

  it('has no accessibility violations', async () => {
    const { container } = renderSection()
    expect(await axe(container)).toHaveNoViolations()
  })
})
