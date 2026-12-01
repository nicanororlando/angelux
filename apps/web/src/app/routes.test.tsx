import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, describe, expect, it } from 'vitest'
import { routes } from '@/app/routes'
import { ThemeProvider } from '@/app/theme/ThemeProvider'
import { dictionaries } from '@/data/dictionaries'

const renderAt = (path: string) =>
  render(
    <ThemeProvider>
      <RouterProvider router={createMemoryRouter(routes, { initialEntries: [path] })} />
    </ThemeProvider>,
  )

afterEach(() => {
  document.documentElement.lang = ''
})

describe('routes', () => {
  it.each([
    ['/', 'es', 'es-AR'],
    ['/en/', 'en', 'en'],
    ['/en', 'en', 'en'],
  ] as const)('%s renders the %s home page inside the site layout', async (path, locale, tag) => {
    renderAt(path)
    const { site, uiLabels } = dictionaries[locale]
    expect(screen.getByRole('heading', { level: 1, name: site.message })).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: uiLabels.mainNavigation })).toBeInTheDocument()
    expect(screen.getByRole('contentinfo')).toBeInTheDocument()
    await waitFor(() => expect(document.documentElement.lang).toBe(tag))
  })

  it.each([
    ['/missing', 'es'],
    ['/en/missing', 'en'],
    ['/business', 'es'],
  ] as const)('%s renders the %s not-found page', (path, locale) => {
    renderAt(path)
    expect(
      screen.getByRole('heading', { level: 1, name: dictionaries[locale].notFound.title }),
    ).toBeInTheDocument()
  })

  it('closes the mobile menu after switching locale from it', async () => {
    const user = userEvent.setup()
    renderAt('/')
    await user.click(screen.getByRole('button', { name: 'Abrir menú' }))
    const dialog = await screen.findByRole('dialog', { name: 'Menú' })
    within(dialog).getByRole('button', { name: 'Idioma ES' }).focus()
    await user.keyboard('{Enter}')
    screen.getByRole('menuitemradio', { name: 'English' }).focus()
    await user.keyboard('{Enter}')

    expect(
      await screen.findByRole('heading', { level: 1, name: dictionaries.en.site.message }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('closes the language menu after switching locale', async () => {
    const user = userEvent.setup()
    renderAt('/')
    screen.getByRole('button', { name: 'Idioma ES' }).focus()
    await user.keyboard('{Enter}')
    screen.getByRole('menuitemradio', { name: 'English' }).focus()
    await user.keyboard('{Enter}')

    expect(
      await screen.findByRole('heading', { level: 1, name: dictionaries.en.site.message }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Language EN' })).toHaveAttribute(
      'aria-expanded',
      'false',
    )
  })
})
