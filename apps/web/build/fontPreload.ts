import type { HtmlTagDescriptor, Plugin } from 'vite'

/** The latin Geist file; `geist-mono-latin-…` and the other subsets don't match. */
export const findGeistLatinFile = (fileNames: readonly string[]) =>
  fileNames.find((name) => /(^|\/)geist-latin-wght-normal-[\w-]+\.woff2$/.test(name))

export const preloadTag = (fileName: string): HtmlTagDescriptor => ({
  tag: 'link',
  attrs: { rel: 'preload', as: 'font', type: 'font/woff2', href: `/${fileName}`, crossorigin: '' },
  injectTo: 'head',
})

// The headline text is set in Geist; preloading the latin file starts the download with the HTML
// instead of waiting for the CSS. The hashed file name only exists in the build output.
export function preloadFonts(): Plugin {
  return {
    name: 'angelux:preload-fonts',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(_html, context) {
        const file = findGeistLatinFile(Object.keys(context.bundle ?? {}))
        return file ? [preloadTag(file)] : []
      },
    },
  }
}
