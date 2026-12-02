import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { LocaleProvider } from '@/app/locale/LocaleProvider'
import { UseCasesSection } from '@/components/sections/use-cases/UseCasesSection'
import { dictionaries, LOCALES } from '@/data/dictionaries'

// A digit next to a percent sign, multiplier, unit, or currency would be an invented metric (DEC-007).
const NUMERIC_CLAIM = /\d\s*(%|x\b|×|hs?\b|horas?\b|hours?\b|\$|us\$|€)|[$€]\s*\d|\bus\$/i

describe.each(LOCALES)('use cases (%s)', (locale) => {
  const { useCases, services, sectionIntros } = dictionaries[locale]
  const renderSection = () =>
    render(
      <LocaleProvider locale={locale}>
        <UseCasesSection />
      </LocaleProvider>,
    )

  it('has 6 use cases pointing at real services', () => {
    expect(useCases.items).toHaveLength(6)
    const serviceIds = services.items.map((service) => service.id)
    for (const item of useCases.items) expect(serviceIds).toContain(item.serviceId)
  })

  it('makes no numeric claims', () => {
    const texts = useCases.items.flatMap((i) => [i.title, i.problem, i.solution, i.benefit])
    for (const text of texts) expect(text, text).not.toMatch(NUMERIC_CLAIM)
  })

  it('labels every card as illustrative and shows the section note', () => {
    renderSection()
    expect(
      screen.getByRole('region', { name: sectionIntros['use-cases'].title }),
    ).toBeInTheDocument()
    expect(screen.getAllByText(useCases.badge)).toHaveLength(6)
    expect(screen.getByText(useCases.note)).toBeInTheDocument()
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(6)
  })

  it('has no accessibility violations', async () => {
    const { container } = renderSection()
    expect(await axe(container)).toHaveNoViolations()
  })
})
