import { describe, expect, it } from 'vitest'
import { findGeistLatinFile, preloadTag } from './fontPreload.ts'

describe('findGeistLatinFile', () => {
  it('picks the Geist latin variable font, not Geist Mono or other subsets', () => {
    const files = [
      'assets/index-abc.js',
      'assets/geist-mono-latin-wght-normal-AAA.woff2',
      'assets/geist-latin-ext-wght-normal-BBB.woff2',
      'assets/geist-latin-wght-normal-CCC.woff2',
    ]
    expect(findGeistLatinFile(files)).toBe('assets/geist-latin-wght-normal-CCC.woff2')
  })

  it('returns undefined when the font is not in the build', () => {
    expect(findGeistLatinFile(['assets/index-abc.js'])).toBeUndefined()
  })
})

describe('preloadTag', () => {
  it('preloads the font anonymously, as the browser fetches it', () => {
    expect(preloadTag('assets/geist.woff2')).toEqual({
      tag: 'link',
      attrs: {
        rel: 'preload',
        as: 'font',
        type: 'font/woff2',
        href: '/assets/geist.woff2',
        crossorigin: '',
      },
      injectTo: 'head',
    })
  })
})
