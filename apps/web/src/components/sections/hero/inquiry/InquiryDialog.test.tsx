import { fireEvent, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { InquiryDialog } from '@/components/sections/hero/inquiry/InquiryDialog'
import { WHATSAPP_NUMBER } from '@/data/contact'
import { dictionaries, LOCALES } from '@/data/dictionaries'
import type { Locale } from '@/data/types'
import { renderWithProviders } from '@/test/render'

type User = ReturnType<typeof userEvent.setup>

const progress = (locale: Locale, current: number) =>
  dictionaries[locale].inquiry.progress
    .replace('{current}', String(current))
    .replace('{total}', '5')

async function openForm(locale: Locale = 'es') {
  const user = userEvent.setup()
  const view = renderWithProviders(<InquiryDialog />, { locale })
  const { inquiry } = dictionaries[locale]
  await user.click(screen.getByRole('button', { name: inquiry.openLabel }))
  return { user, inquiry, ...view }
}

const heading = (name: string) => screen.getByRole('heading', { level: 3, name })

/** Moves focus with Tab until it reaches `element`, then presses `key`. */
async function pressOn(user: User, element: HTMLElement, key: string) {
  for (let tabs = 0; document.activeElement !== element && tabs < 30; tabs++) {
    await user.tab()
  }
  expect(element).toHaveFocus()
  await user.keyboard(key)
}

describe('InquiryDialog', () => {
  it('completes a path with the keyboard alone, focusing each step heading', async () => {
    const user = userEvent.setup()
    renderWithProviders(<InquiryDialog />)
    const { inquiry } = dictionaries.es
    const need = inquiry.needs[0]!
    const trigger = screen.getByRole('button', { name: inquiry.openLabel })
    const button = (name: string) => screen.getByRole('button', { name })

    await pressOn(user, trigger, '{Enter}')
    expect(heading(inquiry.needQuestion)).toHaveFocus()
    expect(screen.getByText(progress('es', 1))).toHaveAttribute('aria-live', 'polite')

    await pressOn(user, button(need.label), '{Enter}')
    expect(heading(need.question!)).toHaveFocus()

    await pressOn(user, screen.getByRole('checkbox', { name: need.details[0]!.label }), ' ')
    await pressOn(user, button(inquiry.continue), '{Enter}')
    expect(heading(inquiry.sizeQuestion)).toHaveFocus()

    await pressOn(user, button(inquiry.sizes[1]!.label), '{Enter}')
    expect(heading(inquiry.timelineQuestion)).toHaveFocus()

    await pressOn(user, button(inquiry.timelines[0]!.label), '{Enter}')
    expect(heading(inquiry.finalQuestion)).toHaveFocus()
    expect(screen.getByText(progress('es', 5))).toBeInTheDocument()

    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(trigger).toHaveFocus()
  })

  it('shows an error when step 2 is submitted empty', async () => {
    const { user, inquiry } = await openForm()
    await user.click(screen.getByRole('button', { name: inquiry.needs[0]!.label }))
    await user.click(screen.getByRole('button', { name: inquiry.continue }))

    const alert = screen.getByRole('alert')
    expect(alert).toHaveTextContent(inquiry.detailsError)
    expect(screen.getByRole('group')).toHaveAccessibleDescription(
      expect.stringContaining(inquiry.detailsError),
    )
    expect(heading(inquiry.needs[0]!.question!)).toBeInTheDocument()
  })

  it('does not let the second click of a double click answer the next question', async () => {
    const { user, inquiry } = await openForm()
    await user.click(screen.getByRole('button', { name: inquiry.needs.at(-1)!.label }))
    await user.click(screen.getByRole('button', { name: inquiry.sizes[0]!.label }))
    fireEvent.click(screen.getByRole('button', { name: inquiry.timelines[0]!.label }), {
      detail: 2,
    })
    expect(heading(inquiry.timelineQuestion)).toBeInTheDocument()
  })

  it('offers the direct WhatsApp link on the first step', async () => {
    const { inquiry } = await openForm()
    const link = screen.getByRole('link', { name: `${inquiry.direct} ${inquiry.newTabHint}` })
    expect(link).toHaveAttribute('href', dictionaries.es.contactChannels[0]!.href)
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  })

  it('builds the final link from the answers, updating with name and note', async () => {
    const { user, inquiry } = await openForm('en')
    await user.click(screen.getByRole('button', { name: inquiry.needs.at(-1)!.label }))
    await user.click(screen.getByRole('button', { name: inquiry.sizes[0]!.label }))
    await user.click(screen.getByRole('button', { name: inquiry.timelines[2]!.label }))
    await user.type(screen.getByLabelText(inquiry.nameLabel), 'Ana')
    await user.type(screen.getByLabelText(inquiry.noteLabel), 'A & B?')

    const link = screen.getByRole('link', { name: `${inquiry.send} ${inquiry.newTabHint}` })
    const url = new URL(link.getAttribute('href')!)
    expect(url.origin + url.pathname).toBe(`https://wa.me/${WHATSAPP_NUMBER}`)
    expect(url.searchParams.get('text')).toBe(
      "Hi Angelux, I'm Ana.\nI need: I'm not sure yet.\nTeam: Just me. Timeline: I'm just exploring.\nA & B?",
    )
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    expect(screen.getByRole('figure')).toHaveTextContent("Hi Angelux, I'm Ana.")
    expect(screen.getByLabelText(inquiry.nameLabel)).toHaveAttribute('maxlength', '60')
    expect(screen.getByLabelText(inquiry.noteLabel)).toHaveAttribute('maxlength', '280')
  })

  it('keeps the answers after closing, and starts over on request', async () => {
    const { user, inquiry } = await openForm()
    await user.click(screen.getByRole('button', { name: inquiry.needs.at(-1)!.label }))
    await user.click(screen.getByRole('button', { name: inquiry.sizes[0]!.label }))
    await user.click(screen.getByRole('button', { name: inquiry.back }))
    expect(screen.getByRole('button', { name: inquiry.sizes[0]!.label })).toHaveAttribute(
      'aria-pressed',
      'true',
    )

    await user.click(screen.getByRole('button', { name: inquiry.closeLabel }))
    await user.click(screen.getByRole('button', { name: inquiry.openLabel }))
    expect(heading(inquiry.sizeQuestion)).toHaveFocus()

    await user.click(screen.getByRole('button', { name: inquiry.sizes[0]!.label }))
    await user.click(screen.getByRole('button', { name: inquiry.timelines[0]!.label }))
    await user.click(screen.getByRole('button', { name: inquiry.restart }))
    expect(heading(inquiry.needQuestion)).toHaveFocus()
    expect(screen.queryByRole('button', { name: inquiry.back })).toBeNull()
  })
})

const cases = LOCALES.flatMap((locale) =>
  ['light', 'dark'].map((theme) => [locale, theme] as const),
)

describe.each(cases)('InquiryDialog accessibility (%s, %s)', (locale, theme) => {
  it('has no violations on any step or in the error state', async () => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    const { user, inquiry } = await openForm(locale)
    const need = inquiry.needs[0]!
    const check = async () => expect(await axe(document.body)).toHaveNoViolations()
    const click = (name: string) =>
      user.click(within(screen.getByRole('dialog')).getByRole('button', { name }))

    await check()
    await click(need.label)
    await check()
    await click(inquiry.continue)
    await check()
    await user.click(screen.getByRole('checkbox', { name: need.details[0]!.label }))
    await click(inquiry.continue)
    await check()
    await click(inquiry.sizes[0]!.label)
    await check()
    await click(inquiry.timelines[0]!.label)
    await check()
  })
})
