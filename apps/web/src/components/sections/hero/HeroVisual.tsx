/**
 * Decorative: tangled lines on the left resolve into one clean path ("hacemos simple lo complejo").
 * The lines draw themselves once on load, then a few pulses travel the clean path and stop.
 * Under reduced motion the drawing is static.
 */
export function HeroVisual({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 320 240"
      fill="none"
      className={className}
    >
      <g
        className="text-white/30 [--draw-delay:200ms]"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      >
        <path
          pathLength={1}
          className="draw-line"
          d="M16 40C80 20 90 120 150 100S120 200 150 120"
        />
        <path pathLength={1} className="draw-line" d="M16 120C70 60 110 180 150 120" />
        <path pathLength={1} className="draw-line" d="M16 200C90 220 80 80 150 120" />
      </g>
      <path
        d="M150 120H292"
        pathLength={1}
        className="draw-line text-lime [--draw-delay:650ms]"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle
        cx="150"
        cy="120"
        r="4"
        className="pulse-travel text-lime opacity-0"
        fill="currentColor"
      />
      <circle
        cx="292"
        cy="120"
        r="10"
        className="ping-soft text-lime opacity-0"
        fill="currentColor"
      />
      <g className="text-white/60" fill="currentColor">
        <circle cx="16" cy="40" r="5" />
        <circle cx="16" cy="120" r="5" />
        <circle cx="16" cy="200" r="5" />
      </g>
      <circle cx="150" cy="120" r="8" className="text-white" fill="currentColor" />
      <circle
        cx="292"
        cy="120"
        r="10"
        className="pop-in text-lime [--draw-delay:1100ms]"
        fill="currentColor"
      />
    </svg>
  )
}
