import { render } from '@testing-library/react'
import type { ReactNode } from 'react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { LocaleProvider } from '@/app/locale/LocaleProvider'
import { ThemeProvider } from '@/app/theme/ThemeProvider'
import type { Locale } from '@/data/types'

type Options = {
  locale?: Locale
  path?: string
}

/** Renders inside a memory router plus the theme and locale providers; `router.state.location` is the URL. */
export function renderWithProviders(ui: ReactNode, { locale = 'es', path = '/' }: Options = {}) {
  const router = createMemoryRouter(
    [
      {
        path: '*',
        element: (
          <ThemeProvider>
            <LocaleProvider locale={locale}>{ui}</LocaleProvider>
          </ThemeProvider>
        ),
      },
    ],
    { initialEntries: [path] },
  )
  return { ...render(<RouterProvider router={router} />), router }
}
