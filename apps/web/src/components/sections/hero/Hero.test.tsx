import { render, screen } from '@testing-library/react'
import type { ComponentProps } from 'react'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { LocaleProvider } from '@/app/locale/LocaleProvider'
import { Hero } from '@/components/sections/hero/Hero'
import { dictionaries, LOCALES } from '@/data/dictionaries'

describe.each(LOCALES)('Hero (%s)', (locale) => {
  const { site } = dictionaries[locale]
  const renderHero = (props: ComponentProps<typeof Hero> = {}) =>
    render(
      <LocaleProvider locale={locale}>
        <Hero {...props} />
      </LocaleProvider>,
    )

  it('renders the only h1 with the message, slogan, and description', () => {
    renderHero()
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(site.message)
    expect(screen.getByText(site.slogan)).toBeInTheDocument()
    expect(screen.getByText(site.description)).toBeInTheDocument()
  })

  it('links the CTAs to contact and services', () => {
    renderHero()
    expect(screen.getByRole('link', { name: site.primaryCta.label })).toHaveAttribute(
      'href',
      site.primaryCta.href,
    )
    expect(screen.getByRole('link', { name: site.secondaryCta.label })).toHaveAttribute(
      'href',
      site.secondaryCta.href,
    )
  })

  it('hides the decorative visual from assistive technology', () => {
    const { container } = renderHero()
    expect(container.querySelector('svg[aria-hidden="true"]')).not.toBeNull()
    expect(screen.queryByRole('img')).toBeNull()
  })

  it('lets a later spec replace the primary CTA', () => {
    renderHero({ primaryAction: <button type="button">Custom</button> })
    expect(screen.getByRole('button', { name: 'Custom' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: site.primaryCta.label })).toBeNull()
  })

  it('has no accessibility violations', async () => {
    const { container } = renderHero()
    expect(await axe(container)).toHaveNoViolations()
  })
})
