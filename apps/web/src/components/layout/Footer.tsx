import { toLocaleHref } from '@/app/locale/paths'
import { useLocale } from '@/app/locale/useLocale'
import { Logo } from '@/components/layout/Logo'
import { Container } from '@/components/ui/Container'
import type { ContactChannel } from '@/data/types'
import { useCopy } from '@/hooks/useCopy'

type FooterProps = {
  /** Defaults to the active locale's channels. */
  channels?: readonly ContactChannel[]
}

const linkClasses =
  'rounded-chip text-ink-muted transition-colors duration-200 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'

const isExternal = (href: string) => href.startsWith('https://')

const CURRENT_YEAR = new Date().getFullYear()

export function Footer({ channels }: FooterProps) {
  const copy = useCopy()
  const locale = useLocale()
  const { footerNavigation, inquiry, site, uiLabels } = copy
  const liveChannels = (channels ?? copy.contactChannels).filter((channel) => channel.href)

  return (
    <footer className="border-t border-border bg-surface-subtle">
      <Container
        size="wide"
        className="flex flex-col gap-10 py-14 lg:flex-row lg:items-start lg:justify-between"
      >
        <div className="flex max-w-sm flex-col gap-3">
          <Logo className="self-start" />
          <p className="text-ink-muted">{site.slogan}</p>
        </div>

        <nav aria-label={uiLabels.footerNavigation}>
          <ul className="grid grid-cols-2 gap-x-10 gap-y-3 sm:flex sm:flex-wrap sm:gap-x-8">
            {footerNavigation.map((item) => (
              <li key={item.href}>
                <a href={toLocaleHref(locale, item.href)} className={linkClasses}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {liveChannels.length > 0 && (
          <ul aria-label={uiLabels.contactChannels} className="flex flex-wrap gap-x-6 gap-y-3">
            {liveChannels.map((channel) => (
              <li key={channel.kind}>
                <a
                  href={channel.href}
                  className={linkClasses}
                  {...(isExternal(channel.href!) && {
                    target: '_blank',
                    rel: 'noopener noreferrer',
                  })}
                >
                  {channel.label}
                  {channel.kind === 'whatsapp' && ' '}
                  {channel.kind === 'whatsapp' && (
                    <span className="sr-only">{inquiry.newTabHint}</span>
                  )}
                </a>
              </li>
            ))}
          </ul>
        )}
      </Container>

      <Container size="wide">
        <p className="border-t border-border py-6 text-sm text-ink-subtle">
          © {CURRENT_YEAR} {site.name}. {site.legal}
        </p>
      </Container>
    </footer>
  )
}
