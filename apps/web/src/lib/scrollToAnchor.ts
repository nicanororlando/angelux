/**
 * Scrolls to an in-page anchor (`#services` or `/en/#services`) and records it in the URL.
 * Anchors on another page are navigated to instead. Smoothness follows the CSS
 * `scroll-behavior`, which respects reduced-motion preferences.
 */
export function scrollToAnchor(
  href: string,
  navigate: (url: string) => void = (url) => window.location.assign(url),
) {
  const url = new URL(href, window.location.href)
  if (url.pathname !== window.location.pathname) {
    navigate(url.href)
    return
  }

  const target = document.getElementById(decodeURIComponent(url.hash.slice(1)))
  if (!target) return

  target.scrollIntoView()
  window.history.pushState(window.history.state, '', url.hash)
}
