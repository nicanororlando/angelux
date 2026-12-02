import { expect, test } from '../fixtures/test.ts'

// The form is client-side only; the WhatsApp link is checked, never followed.
test.describe('hero inquiry', () => {
  test(
    'opens from the hero and ends in a WhatsApp link',
    { tag: ['@smoke', '@regression', '@readonly'] },
    async ({ page }) => {
      await page.goto('/')
      await page.getByRole('button', { name: 'Contanos qué necesitás' }).click()
      const dialog = page.getByRole('dialog')

      await dialog.getByRole('button', { name: 'Todavía no sé' }).click()
      await dialog.getByRole('button', { name: 'Solo yo' }).click()
      await dialog.getByRole('button', { name: 'Estoy explorando' }).click()

      await expect(dialog.getByRole('link', { name: /Enviar por WhatsApp/ })).toHaveAttribute(
        'href',
        /^https:\/\/wa\.me\/\d{8,15}\?text=.+/,
      )
    },
  )
})
