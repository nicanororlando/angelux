import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { LanguageSwitcher } from '@/components/layout/LanguageSwitcher'
import { dictionaries } from '@/data/dictionaries'
import { renderWithProviders } from '@/test/render'

const { uiLabels } = dictionaries.es

const openMenu = async () => {
  const user = userEvent.setup()
  screen.getByRole('button', { name: new RegExp(uiLabels.language) }).focus()
  await user.keyboard('{Enter}')
  return { user, menu: await screen.findByRole('menu') }
}

describe('LanguageSwitcher', () => {
  it('names the trigger with the language label and the visible locale code', () => {
    renderWithProviders(<LanguageSwitcher />)
    expect(screen.getByRole('button', { name: `${uiLabels.language} ES` })).toHaveAttribute(
      'aria-haspopup',
      'menu',
    )
  })

  it('lists both languages in their own language, with the current one checked', async () => {
    renderWithProviders(<LanguageSwitcher />)
    await openMenu()

    const spanish = screen.getByRole('menuitemradio', { name: 'Español' })
    const english = screen.getByRole('menuitemradio', { name: 'English' })
    expect(spanish).toHaveAttribute('aria-checked', 'true')
    expect(spanish).toHaveAttribute('lang', 'es')
    expect(english).toHaveAttribute('aria-checked', 'false')
    expect(english).toHaveAttribute('lang', 'en')
  })

  it('switches to /en/ keeping the section anchor', async () => {
    const { router } = renderWithProviders(<LanguageSwitcher />, { path: '/#services' })
    const { user } = await openMenu()

    screen.getByRole('menuitemradio', { name: 'English' }).focus()
    await user.keyboard('{Enter}')

    expect(router.state.location.pathname).toBe('/en/')
    expect(router.state.location.hash).toBe('#services')
  })

  it('switches back to / from English', async () => {
    const { router } = renderWithProviders(<LanguageSwitcher />, {
      locale: 'en',
      path: '/en/#contact',
    })
    const user = userEvent.setup()
    screen.getByRole('button', { name: /Language/ }).focus()
    await user.keyboard('{Enter}')
    screen.getByRole('menuitemradio', { name: 'Español' }).focus()
    await user.keyboard('{Enter}')

    expect(router.state.location.pathname).toBe('/')
    expect(router.state.location.hash).toBe('#contact')
  })

  it('has no accessibility violations with the menu closed and open', async () => {
    renderWithProviders(<LanguageSwitcher />)
    expect(await axe(document.body)).toHaveNoViolations()

    await openMenu()
    // The open menu is portaled to the end of <body>, outside any landmark, by design.
    expect(await axe(document.body, { rules: { region: { enabled: false } } })).toHaveNoViolations()
  })
})
