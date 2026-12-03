import { Check, Code, Compass, Sparkles, Workflow, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import type { ServiceIcon } from '@/data/types'
import { cn } from '@/lib/cn'

const icons: Record<ServiceIcon, LucideIcon> = {
  code: Code,
  sparkles: Sparkles,
  workflow: Workflow,
  compass: Compass,
}

const tints: Record<ServiceIcon, string> = {
  code: 'bg-sky-soft',
  sparkles: 'bg-lavender-soft',
  workflow: 'bg-amber-soft',
  compass: 'bg-rose-soft',
}

const mock = 'rounded-control bg-surface shadow-card'
const line = 'h-1.5 rounded-full bg-border-strong'
const dot = 'size-1.5 rounded-full'
const typingDot = cn(dot, 'bg-surface motion-safe:group-hover/glow:animate-bounce')

/** A small browser window: a page being built. */
function CodeMock() {
  return (
    <div className={cn(mock, 'flex w-36 flex-col gap-2 p-3')}>
      <div className="flex gap-1">
        <span className={cn(dot, 'bg-border-strong')} />
        <span className={cn(dot, 'bg-border-strong')} />
        <span className={cn(dot, 'bg-border-strong')} />
      </div>
      <span className={cn(line, 'w-20')} />
      <span className={cn(line, 'w-28')} />
      <span className="h-4 w-12 origin-left reveal-pop rounded-chip bg-primary [--pop-delay:450ms]" />
    </div>
  )
}

/** A chat: a question, and an answer being typed while the card is hovered. */
function ChatMock() {
  return (
    <div className="flex w-36 flex-col gap-2">
      <div className={cn(mock, 'flex flex-col gap-1.5 self-start p-2.5')}>
        <span className={cn(line, 'w-20')} />
        <span className={cn(line, 'w-12')} />
      </div>
      <div className="flex reveal-pop gap-1 self-end rounded-control bg-ink px-3 py-2.5 [--pop-delay:450ms]">
        <span className={typingDot} />
        <span className={cn(typingDot, '[animation-delay:120ms]')} />
        <span className={cn(typingDot, '[animation-delay:240ms]')} />
      </div>
    </div>
  )
}

function FlowLine() {
  return (
    <span className="relative h-0.5 w-6 overflow-hidden">
      <span className="absolute inset-y-0 right-0 -left-2 dash-run" />
    </span>
  )
}

/** Three steps of a flow that ends done. */
function WorkflowMock() {
  return (
    <div className="flex items-center gap-1">
      <span className={cn(mock, 'size-8')} />
      <FlowLine />
      <span className={cn(mock, 'size-8')} />
      <FlowLine />
      <span className="inline-flex size-8 reveal-pop items-center justify-center rounded-control bg-primary text-primary-foreground [--pop-delay:600ms]">
        <Check size={16} />
      </span>
    </div>
  )
}

/** A short plan: two steps done, the next one pending. */
function PlanMock() {
  const row = (done: boolean, width: string, extra?: string) => (
    <div className={cn('flex items-center gap-2', extra)}>
      <span
        className={cn(
          'inline-flex size-4 flex-none items-center justify-center rounded-full',
          done ? 'bg-primary text-primary-foreground' : 'border border-border-strong',
        )}
      >
        {done && <Check size={10} strokeWidth={3} />}
      </span>
      <span className={cn(line, width)} />
    </div>
  )

  return (
    <div className={cn(mock, 'flex w-36 flex-col gap-2 p-3')}>
      {row(true, 'w-20')}
      {row(true, 'w-16', 'reveal-pop origin-left [--pop-delay:450ms]')}
      {row(false, 'w-24')}
    </div>
  )
}

const mocks: Record<ServiceIcon, () => ReactNode> = {
  code: CodeMock,
  sparkles: ChatMock,
  workflow: WorkflowMock,
  compass: PlanMock,
}

/** Decorative illustration for a service card: a tinted panel, a tiny mock-up and the service icon. */
export function ServiceVisual({ icon }: { icon: ServiceIcon }) {
  const Icon = icons[icon]
  const Mock = mocks[icon]

  return (
    <div
      aria-hidden="true"
      className={cn('relative flex h-32 items-center justify-center rounded-control', tints[icon])}
    >
      <Mock />
      <span className="absolute -bottom-3 left-4 inline-flex size-10 reveal-pop items-center justify-center rounded-control bg-surface text-primary shadow-card transition-transform duration-350 ease-soft [--pop-delay:300ms] group-hover/glow:-translate-y-1 group-hover/glow:rotate-6 motion-reduce:transform-none">
        <Icon size={20} />
      </span>
    </div>
  )
}
