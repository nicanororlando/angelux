import { cn } from '@/lib/cn'

/**
 * Decorative light that follows the mouse inside its parent. The parent needs
 * `group/glow relative isolate overflow-hidden` and `onPointerMove={trackPointerGlow}`.
 * Only `translate` and `opacity` change, so it stays on the compositor; hidden without hover.
 */
export function PointerGlow({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute top-0 left-0 -z-10 size-96 bg-pointer-glow rounded-full opacity-0 transition-opacity duration-350 ease-soft group-hover/glow:opacity-100 motion-reduce:transition-none',
        className,
      )}
    />
  )
}
