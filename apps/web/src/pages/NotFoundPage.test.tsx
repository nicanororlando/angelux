import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { dictionaries } from '@/data/dictionaries'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { renderWithProviders } from '@/test/render'

describe.each([
  ['es', '/'],
  ['en', '/en/'],
] as const)('NotFoundPage (%s)', (locale, home) => {
  const { notFound } = dictionaries[locale]

  it('explains the page is missing and links back home', () => {
    renderWithProviders(<NotFoundPage />, { locale, path: `${home}missing` })
    expect(screen.getByRole('heading', { level: 1, name: notFound.title })).toBeInTheDocument()
    expect(screen.getByText(notFound.description)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: notFound.homeLink })).toHaveAttribute('href', home)
  })

  it('has no accessibility violations', async () => {
    const { container } = renderWithProviders(<NotFoundPage />, { locale })
    expect(await axe(container)).toHaveNoViolations()
  })
})
