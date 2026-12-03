// Plain data with no imports from `src`: `build/seoFiles.ts` reads it when Vite loads its config.

/** The only place the domain appears. Provisional until bought (DEC-008). Canonicals, `og:url`, the sitemap and robots always point at prod: n2a is the same artifact, kept out of indexes by header. */
export const PUBLIC_SITE_URL = 'https://angelux.io'

/** `hreflang` value per locale; the same tags as `LOCALE_TAGS` in `src/data/dictionaries.ts`. */
export const HREFLANG = { es: 'es-AR', en: 'en' } as const

/** Indexable pages, one path per locale; every entry goes in `sitemap.xml`. */
export const SITEMAP_PAGES: readonly { es: string; en: string }[] = [{ es: '/', en: '/en/' }]
