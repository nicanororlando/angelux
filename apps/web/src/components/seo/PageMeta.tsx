import { useEffect } from 'react'
import { useLocale } from '@/app/locale/useLocale'
import { HREFLANG, PUBLIC_SITE_URL } from '@/config/site'
import { LOCALES } from '@/data/dictionaries'
import type { Locale } from '@/data/types'
import { useCopy } from '@/hooks/useCopy'

type IndexableProps = {
  title: string
  description: string
  /** Path of this page in each locale, for the canonical and the `hreflang` alternates. */
  paths: Record<Locale, string>
  noindex?: never
}

type NoindexProps = {
  title: string
  noindex: true
  description?: never
  paths?: never
}

type PageMetaProps = IndexableProps | NoindexProps

const absolute = (path: string) => `${PUBLIC_SITE_URL}${path}`

/**
 * Per-page head tags through React 19's native hoisting (no head library).
 * index.html ships the same tags for crawlers without JavaScript, marked `data-seo-default`;
 * they go away once a page sets its own so the head never carries two descriptions.
 */
export function PageMeta({ title, description, paths, noindex }: PageMetaProps) {
  const locale = useLocale()
  const { seo } = useCopy()

  useEffect(() => {
    document.head.querySelectorAll('[data-seo-default]').forEach((node) => node.remove())
  }, [])

  if (noindex) {
    return (
      <>
        <title>{title}</title>
        <meta name="robots" content="noindex" />
      </>
    )
  }

  const url = absolute(paths[locale])
  return (
    <>
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      {LOCALES.map((alternate) => (
        <link
          key={alternate}
          rel="alternate"
          hrefLang={HREFLANG[alternate]}
          href={absolute(paths[alternate])}
        />
      ))}
      <link rel="alternate" hrefLang="x-default" href={absolute(paths.es)} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:locale" content={seo.ogLocale} />
    </>
  )
}
