import { Outlet } from 'react-router'
import { LocaleProvider } from '@/app/locale/LocaleProvider'
import { SiteLayout } from '@/components/layout/SiteLayout'
import type { Locale } from '@/data/types'

type LocaleLayoutProps = {
  locale: Locale
}

/** Public site chrome for one locale; the locale comes from the route path. */
export function LocaleLayout({ locale }: LocaleLayoutProps) {
  return (
    <LocaleProvider locale={locale}>
      <SiteLayout>
        <Outlet />
      </SiteLayout>
    </LocaleProvider>
  )
}
