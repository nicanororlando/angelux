import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { TextField } from '@/components/ui/TextField'

describe('TextField', () => {
  it('associates the label with the input', () => {
    render(<TextField label="Nombre" name="name" />)
    const input = screen.getByLabelText('Nombre')
    expect(input.tagName).toBe('INPUT')
    expect(input).toHaveAttribute('name', 'name')
    expect(input).not.toHaveAttribute('aria-invalid', 'true')
  })

  it('uses the given id', () => {
    render(<TextField id="contact-name" label="Nombre" name="name" />)
    expect(screen.getByLabelText('Nombre')).toHaveAttribute('id', 'contact-name')
  })

  it('marks the field invalid and shows the helper text on error', () => {
    render(<TextField label="Email" name="email" error helperText="Ingresá un email válido" />)

    const input = screen.getByLabelText('Email')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAccessibleDescription('Ingresá un email válido')
  })

  it('describes the field with helper text without an error', () => {
    render(<TextField label="Empresa" name="company" helperText="Opcional" />)
    const input = screen.getByLabelText('Empresa')
    expect(input).toHaveAccessibleDescription('Opcional')
    expect(input).not.toHaveAttribute('aria-invalid', 'true')
  })

  it('marks required fields without adding the asterisk to the name', () => {
    render(<TextField label="Nombre" name="name" required />)
    expect(screen.getByRole('textbox', { name: 'Nombre' })).toBeRequired()
  })

  it('renders a textarea when multiline', () => {
    render(<TextField label="Mensaje" name="message" multiline rows={4} />)
    const textarea = screen.getByLabelText('Mensaje')
    expect(textarea.tagName).toBe('TEXTAREA')
    expect(textarea).toHaveAttribute('rows', '4')
  })

  it.each([false, true])('reports typing (multiline: %s)', async (multiline) => {
    const onChange = vi.fn()
    render(<TextField label="Mensaje" name="message" multiline={multiline} onChange={onChange} />)
    await userEvent.type(screen.getByLabelText('Mensaje'), 'Hola')
    expect(onChange).toHaveBeenCalledTimes(4)
  })

  it.each([
    ['default', <TextField key="default" label="Nombre" name="name" />],
    ['required', <TextField key="required" label="Nombre" name="name" required />],
    [
      'error',
      <TextField
        key="error"
        label="Email"
        name="email"
        error
        helperText="Ingresá un email válido"
      />,
    ],
    ['multiline', <TextField key="multiline" label="Mensaje" name="message" multiline rows={4} />],
    ['disabled', <TextField key="disabled" label="Empresa" name="company" disabled />],
  ])('has no accessibility violations (%s)', async (_state, element) => {
    const { container } = render(element)
    expect(await axe(container)).toHaveNoViolations()
  })
})
