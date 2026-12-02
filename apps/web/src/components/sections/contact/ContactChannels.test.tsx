import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { ContactChannels } from '@/components/sections/contact/ContactChannels'
import { dictionaries, LOCALES } from '@/data/dictionaries'
import { renderWithProviders } from '@/test/render'

describe.each(LOCALES)('ContactChannels (%s)', (locale) => {
  const { contactChannels, inquiry } = dictionaries[locale]

  it('links WhatsApp in a new tab and hides channels that are not live', async () => {
    const { container } = renderWithProviders(<ContactChannels />, { locale })
    const link = screen.getByRole('link', { name: `WhatsApp ${inquiry.newTabHint}` })
    expect(link).toHaveAttribute('href', contactChannels[0]!.href)
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    expect(screen.getAllByRole('link')).toHaveLength(1)
    expect(await axe(container)).toHaveNoViolations()
  })
})
