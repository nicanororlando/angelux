import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { LocaleProvider } from '@/app/locale/LocaleProvider'
import { AboutSection } from '@/components/sections/about/AboutSection'
import { dictionaries, LOCALES } from '@/data/dictionaries'

describe.each(LOCALES)('about (%s)', (locale) => {
  const { about, sectionIntros } = dictionaries[locale]
  const renderSection = () =>
    render(
      <LocaleProvider locale={locale}>
        <AboutSection />
      </LocaleProvider>,
    )

  it('renders the philosophy, the approach, and the 4 values', () => {
    renderSection()
    expect(screen.getByRole('region', { name: sectionIntros.about.title })).toBeInTheDocument()
    expect(about.values).toHaveLength(4)
    for (const title of [about.philosophyTitle, about.approachTitle, about.valuesTitle]) {
      expect(screen.getByRole('heading', { level: 3, name: title })).toBeInTheDocument()
    }
    for (const value of about.values) {
      expect(screen.getByText(value.title)).toBeInTheDocument()
      expect(screen.getByText(value.description)).toBeInTheDocument()
    }
  })

  it('has no accessibility violations', async () => {
    const { container } = renderSection()
    expect(await axe(container)).toHaveNoViolations()
  })
})
