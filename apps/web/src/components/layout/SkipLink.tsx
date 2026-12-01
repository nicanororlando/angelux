import { useCopy } from '@/hooks/useCopy'

export const MAIN_CONTENT_ID = 'content'

export function SkipLink() {
  const { uiLabels } = useCopy()

  return (
    <a
      href={`#${MAIN_CONTENT_ID}`}
      className="sr-only rounded-control bg-ink px-4 py-3 font-semibold text-surface focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime"
    >
      {uiLabels.skipToContent}
    </a>
  )
}
