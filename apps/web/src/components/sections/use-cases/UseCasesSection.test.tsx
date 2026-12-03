import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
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

  it('labels every example as illustrative and shows the section note', () => {
    renderSection()
    expect(
      screen.getByRole('region', { name: sectionIntros['use-cases'].title }),
    ).toBeInTheDocument()
    expect(screen.getAllByText(useCases.badge)).toHaveLength(6)
    expect(screen.getByText(useCases.note)).toBeInTheDocument()
  })

  it('starts on the first example, with its service, and one tab per example', () => {
    renderSection()
    const first = useCases.items[0]!
    const tabs = screen.getAllByRole('tab')

    expect(screen.getByRole('tablist', { name: sectionIntros['use-cases'].title })).toBeVisible()
    expect(tabs.map((tab) => tab.textContent)).toEqual(
      useCases.items.map((item, index) => `0${index + 1}${item.title}`),
    )
    expect(tabs[0]).toHaveAttribute('aria-selected', 'true')
    expect(tabs.filter((tab) => tab.tabIndex === 0)).toHaveLength(1)

    const panel = screen.getByRole('tabpanel', { name: first.title })
    expect(panel).toHaveTextContent(first.problem)
    expect(panel).toHaveTextContent(first.solution)
    expect(panel).toHaveTextContent(first.benefit)
    expect(panel).toHaveTextContent(services.items.find((s) => s.id === first.serviceId)!.title)
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(1)
  })

  it('shows the example of the tab that is clicked', async () => {
    const user = userEvent.setup()
    renderSection()
    const target = useCases.items[3]!

    await user.click(screen.getByRole('tab', { name: target.title }))

    expect(screen.getByRole('tab', { name: target.title })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tab', { name: useCases.items[0]!.title })).toHaveAttribute(
      'aria-selected',
      'false',
    )
    expect(screen.getAllByRole('tabpanel')).toHaveLength(1)
    expect(screen.getByRole('tabpanel', { name: target.title })).toHaveTextContent(target.solution)
    expect(Element.prototype.scrollIntoView).toHaveBeenCalled()
  })

  it('moves between examples with the arrow keys, Home and End', async () => {
    const user = userEvent.setup()
    renderSection()
    const titles = useCases.items.map((item) => item.title)
    const selectedTab = () => screen.getByRole('tab', { selected: true })

    await user.tab()
    expect(selectedTab()).toHaveFocus()

    await user.keyboard('{ArrowRight}')
    expect(selectedTab()).toHaveAccessibleName(titles[1])
    expect(selectedTab()).toHaveFocus()
    await user.keyboard('{ArrowDown}')
    expect(selectedTab()).toHaveAccessibleName(titles[2])
    await user.keyboard('{ArrowUp}{ArrowLeft}{ArrowLeft}')
    expect(selectedTab()).toHaveAccessibleName(titles[5])
    await user.keyboard('{ArrowRight}')
    expect(selectedTab()).toHaveAccessibleName(titles[0])
    await user.keyboard('{End}')
    expect(selectedTab()).toHaveAccessibleName(titles[5])
    await user.keyboard('{Home}a')
    expect(selectedTab()).toHaveAccessibleName(titles[0])

    await user.tab()
    expect(screen.getByRole('tabpanel', { name: titles[0] })).toHaveFocus()
  })

  it('has no accessibility violations, before and after choosing another example', async () => {
    const user = userEvent.setup()
    const { container } = renderSection()
    expect(await axe(container)).toHaveNoViolations()

    await user.click(screen.getByRole('tab', { name: useCases.items[4]!.title }))
    expect(await axe(container)).toHaveNoViolations()
  })
})
