import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router'
import { homePath } from '@/app/locale/paths'
import { useLocale } from '@/app/locale/useLocale'
import { PageMeta } from '@/components/seo/PageMeta'
import { Container } from '@/components/ui/Container'
import { Heading } from '@/components/ui/Heading'
import { useCopy } from '@/hooks/useCopy'

export function NotFoundPage() {
  const { notFound, seo } = useCopy()
  const locale = useLocale()

  return (
    <>
      <PageMeta title={seo.notFound.title} noindex />
      <Container className="flex flex-col items-center gap-6 py-[88px] text-center lg:py-[120px]">
        <p className="font-mono text-eyebrow text-primary uppercase">404</p>
        <Heading level={1} size="title" className="text-ink">
          {notFound.title}
        </Heading>
        <p className="max-w-[52ch] text-lead text-ink-muted">{notFound.description}</p>
        <Link
          to={homePath(locale)}
          className="inline-flex h-12 items-center gap-2 rounded-control bg-primary px-6 font-semibold text-primary-foreground transition-colors duration-200 ease-soft hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <ArrowLeft aria-hidden="true" size={18} />
          {notFound.homeLink}
        </Link>
      </Container>
    </>
  )
}
