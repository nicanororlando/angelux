import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { Header } from '@/components/layout/Header'
import { dictionaries } from '@/data/dictionaries'
import { renderWithProviders } from '@/test/render'

const { navigation, site, uiLabels } = dictionaries.es

const renderHeader = (locale: 'es' | 'en' = 'es') =>
  renderWithProviders(
    <>
      <Header />
      <div id="services" />
    </>,
    { locale },
  )

describe('Header', () => {
  it('renders the main navigation links, theme and language controls, and the contact CTA', () => {
    renderHeader()
    const banner = screen.getByRole('banner')

    const nav = within(banner).getByRole('navigation', { name: uiLabels.mainNavigation })
    for (const item of navigation) {
      expect(within(nav).getByRole('link', { name: item.label })).toHaveAttribute(
        'href',
        `/${item.href}`,
      )
    }
    expect(within(banner).getByRole('link', { name: site.primaryCta.label })).toHaveAttribute(
      'href',
      `/${site.primaryCta.href}`,
    )
    expect(within(banner).getByRole('link', { name: uiLabels.homeLink })).toHaveAttribute(
      'href',
      '/#home',
    )
    expect(within(banner).getByRole('button', { name: uiLabels.darkTheme })).toBeInTheDocument()
    expect(
      within(banner).getByRole('button', { name: new RegExp(uiLabels.language) }),
    ).toBeInTheDocument()
  })

  it('uses the English copy and /en/ links in English', () => {
    renderHeader('en')
    const en = dictionaries.en
    const nav = screen.getByRole('navigation', { name: en.uiLabels.mainNavigation })
    expect(within(nav).getByRole('link', { name: en.navigation[0].label })).toHaveAttribute(
      'href',
      `/en/${en.navigation[0].href}`,
    )
  })

  it('opens the mobile menu and closes it after navigating, then scrolls to the target', async () => {
    const user = userEvent.setup()
    renderHeader()

    const menuButton = screen.getByRole('button', { name: uiLabels.openMenu })
    expect(menuButton).toHaveAttribute('aria-expanded', 'false')

    await user.click(menuButton)
    expect(menuButton).toHaveAttribute('aria-expanded', 'true')
    const dialog = await screen.findByRole('dialog', { name: uiLabels.mobileMenu })
    expect(within(dialog).getByRole('button', { name: uiLabels.darkTheme })).toBeInTheDocument()

    await user.click(within(dialog).getByRole('link', { name: navigation[0].label }))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(menuButton).toHaveAttribute('aria-expanded', 'false')
    await waitFor(() =>
      expect(document.getElementById('services')!.scrollIntoView).toHaveBeenCalled(),
    )
    expect(window.location.hash).toBe('#services')
  })

  it('closes the mobile menu with its close button', async () => {
    const user = userEvent.setup()
    renderHeader()

    await user.click(screen.getByRole('button', { name: uiLabels.openMenu }))
    const dialog = await screen.findByRole('dialog', { name: uiLabels.mobileMenu })
    await user.click(within(dialog).getByRole('button', { name: uiLabels.closeMenu }))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it('closes the mobile menu with Escape and returns focus to the menu button', async () => {
    const user = userEvent.setup()
    renderHeader()

    const menuButton = screen.getByRole('button', { name: uiLabels.openMenu })
    menuButton.focus()
    await user.keyboard('{Enter}')
    await screen.findByRole('dialog', { name: uiLabels.mobileMenu })
    await user.keyboard('{Escape}')

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(menuButton).toHaveFocus()
  })

  it('has no accessibility violations with the mobile menu closed', async () => {
    renderHeader()
    expect(await axe(document.body)).toHaveNoViolations()
  })

  it('has no accessibility violations with the mobile menu open', async () => {
    const user = userEvent.setup()
    renderHeader()

    await user.click(screen.getByRole('button', { name: uiLabels.openMenu }))
    await screen.findByRole('dialog', { name: uiLabels.mobileMenu })

    // The menu renders in a portal, so audit the whole document.
    expect(await axe(document.body)).toHaveNoViolations()
  })
})
