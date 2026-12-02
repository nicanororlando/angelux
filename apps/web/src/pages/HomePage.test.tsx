import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { LocaleProvider } from '@/app/locale/LocaleProvider'
import { InquiryProvider } from '@/components/sections/hero/inquiry/InquiryProvider'
import { dictionaries, LOCALES } from '@/data/dictionaries'
import { HomePage } from '@/pages/HomePage'

describe.each(LOCALES)('HomePage (%s)', (locale) => {
  const { footerNavigation, navigation, site, sectionIntros } = dictionaries[locale]
  const renderPage = () =>
    render(
      <LocaleProvider locale={locale}>
        <InquiryProvider>
          <HomePage />
        </InquiryProvider>
      </LocaleProvider>,
    )

  it('has exactly one h1 carrying the central message', () => {
    renderPage()
    const h1s = screen.getAllByRole('heading', { level: 1 })
    expect(h1s).toHaveLength(1)
    expect(h1s[0]).toHaveTextContent(site.message)
  })

  it('renders an intro for every content section', () => {
    renderPage()
    for (const intro of Object.values(sectionIntros)) {
      expect(screen.getByRole('region', { name: intro.title })).toBeInTheDocument()
    }
  })

  it('resolves every navigation and CTA anchor to a section on the page', () => {
    const { container } = renderPage()
    const anchors = [...navigation, ...footerNavigation, site.primaryCta, site.secondaryCta].map(
      (link) => link.href,
    )

    for (const href of anchors) {
      expect(container.querySelector(href), href).not.toBeNull()
    }
    expect(container.querySelector('#home')).not.toBeNull()
  })

  it('has no accessibility violations', async () => {
    const { container } = renderPage()
    expect(await axe(container)).toHaveNoViolations()
  })
})
