import type { RouteObject } from 'react-router'
import { LocaleLayout } from '@/app/LocaleLayout'
import { homePath } from '@/app/locale/paths'
import { LOCALES } from '@/data/dictionaries'
import { HomePage } from '@/pages/HomePage'
import { NotFoundPage } from '@/pages/NotFoundPage'

// `/` (es) and `/en/` (en); any other path under a locale renders its not-found page.
export const routes: RouteObject[] = LOCALES.map((locale) => ({
  path: homePath(locale),
  element: <LocaleLayout locale={locale} />,
  children: [
    { index: true, element: <HomePage /> },
    { path: '*', element: <NotFoundPage /> },
  ],
}))
