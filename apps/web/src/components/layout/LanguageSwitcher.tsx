import { Languages } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router'
import { homePath } from '@/app/locale/paths'
import { useLocale } from '@/app/locale/useLocale'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/shadcn/dropdown-menu'
import { LOCALES } from '@/data/dictionaries'
import type { Locale } from '@/data/types'
import { useCopy } from '@/hooks/useCopy'
import { cn } from '@/lib/cn'

const isLocale = (value: string): value is Locale => (LOCALES as readonly string[]).includes(value)

type LanguageSwitcherProps = {
  className?: string
}

/** ES/EN menu; switching keeps the section anchor (`/#services` ↔ `/en/#services`). */
export function LanguageSwitcher({ className }: LanguageSwitcherProps) {
  const { uiLabels } = useCopy()
  const locale = useLocale()
  const navigate = useNavigate()
  const { hash } = useLocation()

  const handleChange = (value: string) => {
    if (!isLocale(value) || value === locale) return
    void navigate({ pathname: homePath(value), hash })
  }

  const code = locale.toUpperCase()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        // The name keeps the visible code (label in name, WCAG 2.5.3).
        aria-label={`${uiLabels.language} ${code}`}
        className={cn(
          'inline-flex h-10 items-center gap-1.5 rounded-control px-2.5 text-sm font-semibold text-ink-muted transition-colors duration-200 ease-soft hover:bg-surface-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
          className,
        )}
      >
        <Languages aria-hidden="true" className="size-4" />
        <span>{code}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuRadioGroup value={locale} onValueChange={handleChange}>
          {LOCALES.map((option) => (
            <DropdownMenuRadioItem key={option} value={option} lang={option}>
              {uiLabels.languageNames[option]}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
