import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { LocaleProvider } from '@/app/locale/LocaleProvider'
import { FaqSection } from '@/components/sections/faq/FaqSection'
import { dictionaries, LOCALES } from '@/data/dictionaries'
import { SECTION_IDS, toAnchor } from '@/data/sectionIds'

// Prices, figures, and dates are decided per project, never promised on the page (DEC-007).
const PRICE_OR_FIGURE =
  /[$€£]|\bUS\$|\d\s*(%|usd|ars|dólares|dolares|dollars|pesos|euros|días|dias|days|semanas|weeks|meses|months|horas|hours)\b/i

describe.each(LOCALES)('FAQ (%s)', (locale) => {
  const { faq, sectionIntros, footerNavigation } = dictionaries[locale]
  const renderSection = () =>
    render(
      <LocaleProvider locale={locale}>
        <FaqSection />
      </LocaleProvider>,
    )

  it('has 8 questions with unique ids and no prices or figures', () => {
    expect(faq.items).toHaveLength(8)
    expect(new Set(faq.items.map((item) => item.id)).size).toBe(8)
    for (const item of faq.items) {
      expect(`${item.question} ${item.answer}`).not.toMatch(PRICE_OR_FIGURE)
    }
  })

  it('is reachable from the footer links', () => {
    expect(footerNavigation.map((link) => link.href)).toContain(toAnchor(SECTION_IDS.faq))
  })

  it('renders each question as an h3 accordion trigger, collapsed at first', () => {
    renderSection()
    expect(screen.getByRole('region', { name: sectionIntros.faq.title })).toBeInTheDocument()
    for (const item of faq.items) {
      const heading = screen.getByRole('heading', { level: 3, name: item.question })
      expect(heading).toBeInTheDocument()
      expect(screen.getByRole('button', { name: item.question })).toHaveAttribute(
        'aria-expanded',
        'false',
      )
    }
  })

  it('opens answers with the keyboard and lets several stay open', async () => {
    const user = userEvent.setup()
    renderSection()
    const [first, second] = faq.items
    await user.tab()
    expect(screen.getByRole('button', { name: first!.question })).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(screen.getByText(first!.answer)).toBeVisible()

    await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('button', { name: second!.question })).toHaveFocus()
    await user.keyboard(' ')
    expect(screen.getByText(second!.answer)).toBeVisible()
    expect(screen.getByText(first!.answer)).toBeVisible()
  })

  it('has no accessibility violations, collapsed and expanded', async () => {
    const user = userEvent.setup()
    const { container } = renderSection()
    expect(await axe(container)).toHaveNoViolations()
    await user.click(screen.getByRole('button', { name: faq.items[0]!.question }))
    expect(await axe(container)).toHaveNoViolations()
  })
})
