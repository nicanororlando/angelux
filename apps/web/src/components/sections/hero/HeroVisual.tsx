/** Decorative: tangled lines on the left resolve into one clean path ("hacemos simple lo complejo"). */
export function HeroVisual({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 320 240"
      fill="none"
      className={className}
    >
      <g className="text-white/30" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
        <path d="M16 40C80 20 90 120 150 100S120 200 150 120" />
        <path d="M16 120C70 60 110 180 150 120" />
        <path d="M16 200C90 220 80 80 150 120" />
      </g>
      <path
        d="M150 120H292"
        className="text-lime"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <g className="text-white/60" fill="currentColor">
        <circle cx="16" cy="40" r="5" />
        <circle cx="16" cy="120" r="5" />
        <circle cx="16" cy="200" r="5" />
      </g>
      <circle cx="150" cy="120" r="8" className="text-white" fill="currentColor" />
      <circle cx="292" cy="120" r="10" className="text-lime" fill="currentColor" />
    </svg>
  )
}
