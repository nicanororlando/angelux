import { useRef, useState, type MouseEvent } from 'react'
import { ArrowRight, Menu, X } from 'lucide-react'
import { toLocaleHref } from '@/app/locale/paths'
import { useLocale } from '@/app/locale/useLocale'
import { LanguageSwitcher } from '@/components/layout/LanguageSwitcher'
import { Logo } from '@/components/layout/Logo'
import { ThemeToggle } from '@/components/layout/ThemeToggle'
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from '@/components/shadcn/sheet'
import { Button } from '@/components/ui/Button'
import { useCopy } from '@/hooks/useCopy'
import { scrollToAnchor } from '@/lib/scrollToAnchor'

const iconButtonClasses =
  'inline-flex size-11 items-center justify-center rounded-control text-ink transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-primary'

/** Menu button plus the mobile sheet; the button is the sheet trigger, so focus returns to it on close. */
export function MobileNav() {
  const { navigation, site, uiLabels } = useCopy()
  const locale = useLocale()
  const [open, setOpen] = useState(false)
  const pendingHref = useRef<string | null>(null)

  // The sheet locks page scroll while open, so anchor navigation waits until it has closed.
  const handleNavigate = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault()
    pendingHref.current = event.currentTarget.getAttribute('href')
    setOpen(false)
  }

  const handleCloseAutoFocus = (event: Event) => {
    if (!pendingHref.current) return
    event.preventDefault()
    scrollToAnchor(pendingHref.current)
    pendingHref.current = null
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger aria-label={uiLabels.openMenu} className={`${iconButtonClasses} lg:hidden`}>
        <Menu aria-hidden="true" size={22} />
      </SheetTrigger>
      <SheetContent
        side="right"
        showCloseButton={false}
        aria-describedby={undefined}
        onCloseAutoFocus={handleCloseAutoFocus}
        className="w-full max-w-sm bg-surface p-6 text-base text-ink data-[side=right]:w-full"
      >
        <SheetTitle className="sr-only">{uiLabels.mobileMenu}</SheetTitle>
        <div className="flex h-12 items-center justify-between">
          <Logo onClick={handleNavigate} />
          <SheetClose aria-label={uiLabels.closeMenu} className={iconButtonClasses}>
            <X aria-hidden="true" size={22} />
          </SheetClose>
        </div>

        <nav aria-label={uiLabels.mainNavigation} className="mt-8">
          <ul className="flex flex-col gap-1">
            {navigation.map((item) => (
              <li key={item.href}>
                <a
                  href={toLocaleHref(locale, item.href)}
                  onClick={handleNavigate}
                  className="block rounded-control px-3 py-3 text-lg font-medium text-ink transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-primary"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mt-6 flex items-center gap-2">
          <ThemeToggle label={uiLabels.darkTheme} />
          <LanguageSwitcher />
        </div>

        <Button
          href={toLocaleHref(locale, site.primaryCta.href)}
          onClick={handleNavigate}
          size="lg"
          icon={<ArrowRight size={18} />}
          className="mt-auto w-full"
        >
          {site.primaryCta.label}
        </Button>
      </SheetContent>
    </Sheet>
  )
}
