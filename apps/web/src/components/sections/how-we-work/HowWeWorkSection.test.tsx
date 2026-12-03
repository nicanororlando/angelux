import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { LocaleProvider } from '@/app/locale/LocaleProvider'
import { HowWeWorkSection } from '@/components/sections/how-we-work/HowWeWorkSection'
import { dictionaries, LOCALES } from '@/data/dictionaries'

describe.each(LOCALES)('how we work (%s)', (locale) => {
  const { process, sectionIntros } = dictionaries[locale]
  const renderSection = () =>
    render(
      <LocaleProvider locale={locale}>
        <HowWeWorkSection />
      </LocaleProvider>,
    )

  it('has 4 steps with unique ids', () => {
    expect(process.steps).toHaveLength(4)
    expect(new Set(process.steps.map((step) => step.id)).size).toBe(4)
  })

  it('renders an ordered list with one item per step and its deliverable', () => {
    renderSection()
    expect(
      screen.getByRole('region', { name: sectionIntros['how-we-work'].title }),
    ).toBeInTheDocument()
    const items = within(screen.getByRole('list')).getAllByRole('listitem')
    expect(items).toHaveLength(4)
    process.steps.forEach((step, index) => {
      expect(
        within(items[index]!).getByRole('heading', { level: 3, name: step.title }),
      ).toBeInTheDocument()
      expect(items[index]).toHaveTextContent(step.deliverable)
    })
    expect(screen.getByRole('list').tagName).toBe('OL')
  })

  it('keeps the step numbers and connectors out of the accessible name of each step', () => {
    renderSection()
    const items = within(screen.getByRole('list')).getAllByRole('listitem')
    items.forEach((item, index) => {
      const decoration = item.querySelector('[aria-hidden="true"]')!
      expect(decoration).toHaveTextContent(String(index + 1))
      expect(decoration.querySelectorAll('.dash-run')).toHaveLength(
        index < items.length - 1 ? 1 : 0,
      )
    })
  })

  it('has no accessibility violations', async () => {
    const { container } = renderSection()
    expect(await axe(container)).toHaveNoViolations()
  })
})
