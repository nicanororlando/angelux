import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { Footer } from '@/components/layout/Footer'
import { dictionaries } from '@/data/dictionaries'
import { renderWithProviders } from '@/test/render'

const { footerNavigation, site, uiLabels } = dictionaries.es

describe('Footer', () => {
  it('shows the copyright for the current year', () => {
    renderWithProviders(<Footer channels={[]} />)
    const year = new Date().getFullYear()
    expect(screen.getByRole('contentinfo')).toHaveTextContent(
      `© ${year} ${site.name}. ${site.legal}`,
    )
  })

  it('links every footer item to its section on the locale home page', () => {
    renderWithProviders(<Footer channels={[]} />, { locale: 'en' })
    const nav = screen.getByRole('navigation', { name: dictionaries.en.uiLabels.footerNavigation })
    const links = within(nav).getAllByRole('link')
    expect(links.map((link) => link.getAttribute('href'))).toEqual(
      dictionaries.en.footerNavigation.map((item) => `/en/${item.href}`),
    )
  })

  it('renders only the contact channels that have a link', () => {
    renderWithProviders(
      <Footer
        channels={[
          { kind: 'email', label: 'Correo electrónico', href: 'mailto:hola@angelux.example' },
          { kind: 'whatsapp', label: 'WhatsApp' },
        ]}
      />,
    )

    const list = screen.getByRole('list', { name: uiLabels.contactChannels })
    expect(within(list).getAllByRole('link')).toHaveLength(1)
    const email = within(list).getByRole('link', { name: 'Correo electrónico' })
    expect(email).toHaveAttribute('href', 'mailto:hola@angelux.example')
    expect(email).not.toHaveAttribute('target')
  })

  it('opens external channels in a new tab without an opener', () => {
    renderWithProviders(
      <Footer
        channels={[
          { kind: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/company/x' },
        ]}
      />,
    )
    const link = screen.getByRole('link', { name: 'LinkedIn' })
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  })

  it('says that the WhatsApp channel opens in a new tab', () => {
    renderWithProviders(<Footer />)
    const { inquiry } = dictionaries.es
    const link = screen.getByRole('link', { name: `WhatsApp ${inquiry.newTabHint}` })
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  })

  it('omits the contact channel list when no channel is live', () => {
    renderWithProviders(<Footer channels={[{ kind: 'whatsapp', label: 'WhatsApp' }]} />)
    expect(screen.queryByRole('list', { name: uiLabels.contactChannels })).not.toBeInTheDocument()
    expect(screen.getAllByRole('link').length).toBe(footerNavigation.length + 1)
  })

  it.each([
    [
      'with live channels',
      [{ kind: 'email' as const, label: 'Correo', href: 'mailto:hola@angelux.example' }],
    ],
    ['without live channels', []],
  ])('has no accessibility violations (%s)', async (_state, channels) => {
    const { container } = renderWithProviders(<Footer channels={channels} />)
    expect(await axe(container)).toHaveNoViolations()
  })
})
