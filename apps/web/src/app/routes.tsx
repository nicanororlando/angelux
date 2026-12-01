import type { RouteObject } from 'react-router'
import { LocaleLayout } from '@/app/LocaleLayout'
import { homePath } from '@/app/locale/paths'
import { LOCALES } from '@/data/dictionaries'
import { HomePage } from '@/pages/HomePage'
import { NotFoundPage } from '@/pages/NotFoundPage'

// `/` (es) and `/en/` (en); any other path under a locale renders its not-found page.
// The key remounts the layout on a locale switch so open menus and sheets don't carry over.
export const routes: RouteObject[] = LOCALES.map((locale) => ({
  path: homePath(locale),
  element: <LocaleLayout key={locale} locale={locale} />,
  children: [
    { index: true, element: <HomePage /> },
    { path: '*', element: <NotFoundPage /> },
  ],
}))
