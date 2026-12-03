import { describe, expect, it } from 'vitest'
import { PUBLIC_SITE_URL } from '@/config/site'
import { dictionaries, LOCALES } from '@/data/dictionaries'
import { PageMeta } from '@/components/seo/PageMeta'
import { renderWithProviders } from '@/test/render'

const paths = { es: '/privacidad', en: '/en/privacy' } as const
const metaContent = (selector: string) =>
  document.head.querySelector<HTMLMetaElement>(selector)?.content
const linkHref = (selector: string) => document.head.querySelector<HTMLLinkElement>(selector)?.href

describe.each(LOCALES)('PageMeta (%s)', (locale) => {
  const { seo } = dictionaries[locale]
  const render = () =>
    renderWithProviders(
      <PageMeta title="Privacidad | Angelux" description="Descripción" paths={paths} />,
      {
        locale,
      },
    )

  it('sets the title and the description', () => {
    render()
    expect(document.title).toBe('Privacidad | Angelux')
    expect(metaContent('meta[name="description"]')).toBe('Descripción')
  })

  it('points the canonical at the production url of the current locale', () => {
    render()
    expect(linkHref('link[rel="canonical"]')).toBe(`${PUBLIC_SITE_URL}${paths[locale]}`)
  })

  it('declares es-AR, en and x-default alternates', () => {
    render()
    expect(linkHref('link[rel="alternate"][hreflang="es-AR"]')).toBe(
      `${PUBLIC_SITE_URL}${paths.es}`,
    )
    expect(linkHref('link[rel="alternate"][hreflang="en"]')).toBe(`${PUBLIC_SITE_URL}${paths.en}`)
    expect(linkHref('link[rel="alternate"][hreflang="x-default"]')).toBe(
      `${PUBLIC_SITE_URL}${paths.es}`,
    )
  })

  it('sets the Open Graph tags for the locale', () => {
    render()
    expect(metaContent('meta[property="og:title"]')).toBe('Privacidad | Angelux')
    expect(metaContent('meta[property="og:description"]')).toBe('Descripción')
    expect(metaContent('meta[property="og:url"]')).toBe(`${PUBLIC_SITE_URL}${paths[locale]}`)
    expect(metaContent('meta[property="og:locale"]')).toBe(seo.ogLocale)
  })

  it('does not ask crawlers to skip the page', () => {
    render()
    expect(document.head.querySelector('meta[name="robots"]')).toBeNull()
  })

  it('replaces the static head defaults that index.html ships', () => {
    document.head.insertAdjacentHTML(
      'beforeend',
      '<meta data-seo-default name="description" content="static" />' +
        '<meta data-seo-default property="og:title" content="static" />',
    )
    render()
    expect(document.head.querySelectorAll('meta[name="description"]')).toHaveLength(1)
    expect(document.head.querySelectorAll('meta[property="og:title"]')).toHaveLength(1)
    expect(document.head.querySelector('[data-seo-default]')).toBeNull()
  })
})

describe('PageMeta noindex', () => {
  it('asks crawlers to skip the page and adds no canonical or alternates', () => {
    renderWithProviders(<PageMeta title="Nada | Angelux" noindex />)
    expect(document.title).toBe('Nada | Angelux')
    expect(metaContent('meta[name="robots"]')).toBe('noindex')
    expect(document.head.querySelector('link[rel="canonical"]')).toBeNull()
    expect(document.head.querySelector('link[rel="alternate"]')).toBeNull()
  })
})
