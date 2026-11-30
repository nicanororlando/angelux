import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { SiteLayout } from '@/components/layout/SiteLayout'
import { dictionaries } from '@/data/dictionaries'
import { renderWithProviders } from '@/test/render'

const { uiLabels } = dictionaries.es

describe('SiteLayout', () => {
  it('offers a skip link as the first focusable element, targeting the main content', async () => {
    renderWithProviders(
      <SiteLayout>
        <p>Contenido</p>
      </SiteLayout>,
    )

    await userEvent.tab()
    const skipLink = screen.getByRole('link', { name: uiLabels.skipToContent })
    expect(skipLink).toHaveFocus()
    expect(skipLink).toHaveAttribute('href', '#content')
    expect(screen.getByRole('main')).toHaveAttribute('id', 'content')
    expect(screen.getByRole('main')).toHaveTextContent('Contenido')
  })

  it('has no accessibility violations', async () => {
    renderWithProviders(
      <SiteLayout>
        <p>Contenido</p>
      </SiteLayout>,
    )
    expect(await axe(document.body)).toHaveNoViolations()
  })
})
