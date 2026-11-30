import type { MouseEventHandler } from 'react'
import { homePath } from '@/app/locale/paths'
import { useLocale } from '@/app/locale/useLocale'
import { SECTION_IDS, toAnchor } from '@/data/sectionIds'
import { useCopy } from '@/hooks/useCopy'
import { cn } from '@/lib/cn'

type LogoProps = {
  className?: string
  onClick?: MouseEventHandler<HTMLAnchorElement>
}

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={cn('size-8 shrink-0', className)}>
      <rect width="32" height="32" rx="9" className="fill-primary" />
      <path
        d="M10 22V10l12 12V10"
        fill="none"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="stroke-primary-foreground"
      />
      <circle cx="23.5" cy="8.5" r="2.75" className="fill-lime" />
    </svg>
  )
}

export function Logo({ className, onClick }: LogoProps) {
  const { site, uiLabels } = useCopy()
  const locale = useLocale()

  return (
    <a
      href={`${homePath(locale)}${toAnchor(SECTION_IDS.home)}`}
      aria-label={uiLabels.homeLink}
      onClick={onClick}
      className={cn(
        'inline-flex items-center gap-2.5 rounded-control transition-opacity duration-200 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary',
        className,
      )}
    >
      <LogoMark />
      <span aria-hidden="true" className="text-[1.25rem] font-semibold tracking-[-0.03em] text-ink">
        {site.name}
      </span>
    </a>
  )
}
