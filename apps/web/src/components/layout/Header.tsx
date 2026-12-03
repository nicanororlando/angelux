import { ArrowRight } from 'lucide-react'
import { toLocaleHref } from '@/app/locale/paths'
import { useLocale } from '@/app/locale/useLocale'
import { LanguageSwitcher } from '@/components/layout/LanguageSwitcher'
import { Logo } from '@/components/layout/Logo'
import { MobileNav } from '@/components/layout/MobileNav'
import { ThemeToggle } from '@/components/layout/ThemeToggle'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { useCopy } from '@/hooks/useCopy'
import { useScrolled } from '@/hooks/useScrolled'
import { cn } from '@/lib/cn'

const SCROLL_SEPARATOR_THRESHOLD = 8

export function Header() {
  const { navigation, site, uiLabels } = useCopy()
  const locale = useLocale()
  const scrolled = useScrolled(SCROLL_SEPARATOR_THRESHOLD)

  return (
    <header
      className={cn(
        'sticky top-0 z-40 bg-surface/90 backdrop-blur-md transition-shadow duration-200 ease-soft',
        scrolled && 'shadow-[0_1px_0_var(--color-border)]',
      )}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 scroll-progress bg-primary"
      />
      <Container
        size="wide"
        className="flex h-(--header-height) items-center justify-between gap-6"
      >
        <Logo />

        <nav aria-label={uiLabels.mainNavigation} className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {navigation.map((item) => (
              <li key={item.href}>
                <a
                  href={toLocaleHref(locale, item.href)}
                  className="rounded-control px-3 py-2 text-[0.9375rem] font-medium text-ink-muted transition-colors duration-200 hover:bg-surface-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-primary"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-1 lg:flex">
            <ThemeToggle label={uiLabels.darkTheme} />
            <LanguageSwitcher />
          </div>
          <div className="hidden sm:block">
            <Button
              href={toLocaleHref(locale, site.primaryCta.href)}
              size="sm"
              icon={<ArrowRight size={16} />}
            >
              {site.primaryCta.label}
            </Button>
          </div>
          <MobileNav />
        </div>
      </Container>
    </header>
  )
}
