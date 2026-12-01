import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { ThemeProvider } from '@/app/theme/ThemeProvider'
import { ThemeToggle } from '@/components/layout/ThemeToggle'
import { setSystemTheme } from '@/test/matchMedia'

const renderToggle = () =>
  render(
    <ThemeProvider>
      <ThemeToggle label="Tema oscuro" />
    </ThemeProvider>,
  )

describe('ThemeToggle', () => {
  it('is a toggle button named by its label, not pressed in light', () => {
    renderToggle()
    expect(screen.getByRole('button', { name: 'Tema oscuro' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
  })

  it('is pressed when the system theme is dark', () => {
    setSystemTheme('dark')
    renderToggle()
    expect(screen.getByRole('button', { name: 'Tema oscuro' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  it('switches the theme on click and with the keyboard', async () => {
    const user = userEvent.setup()
    renderToggle()
    const toggle = screen.getByRole('button', { name: 'Tema oscuro' })

    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-pressed', 'true')
    expect(document.documentElement).toHaveClass('dark')

    toggle.focus()
    await user.keyboard('{Enter}')
    expect(toggle).toHaveAttribute('aria-pressed', 'false')
    expect(document.documentElement).not.toHaveClass('dark')
  })

  it.each(['light', 'dark'] as const)('has no axe violations in the %s theme', async (theme) => {
    setSystemTheme(theme)
    const { container } = renderToggle()
    expect(await axe(container)).toHaveNoViolations()
  })
})
