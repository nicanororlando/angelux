import { Outlet, type RouteObject } from 'react-router'
import { LocaleLayout } from '@/app/LocaleLayout'
import { homePath } from '@/app/locale/paths'
import { InquiryProvider } from '@/components/sections/hero/inquiry/InquiryProvider'
import { LOCALES } from '@/data/dictionaries'
import { HomePage } from '@/pages/HomePage'
import { NotFoundPage } from '@/pages/NotFoundPage'

// `/` (es) and `/en/` (en); any other path under a locale renders its not-found page.
// The key remounts the layout on a locale switch so open menus and sheets don't carry over.
const localeRoutes: RouteObject[] = LOCALES.map((locale) => ({
  path: homePath(locale),
  element: <LocaleLayout key={locale} locale={locale} />,
  children: [
    { index: true, element: <HomePage /> },
    { path: '*', element: <NotFoundPage /> },
  ],
}))

// The pathless parent outlives a locale switch, so the inquiry answers do too.
export const routes: RouteObject[] = [
  {
    element: (
      <InquiryProvider>
        <Outlet />
      </InquiryProvider>
    ),
    children: localeRoutes,
  },
]
