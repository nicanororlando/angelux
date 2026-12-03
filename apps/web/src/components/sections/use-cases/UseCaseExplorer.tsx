import { useId, useRef, useState, type KeyboardEvent } from 'react'
import { UseCasePanel } from '@/components/sections/use-cases/UseCasePanel'
import type { UseCasesCopy } from '@/data/types'
import { cn } from '@/lib/cn'

type UseCaseExplorerProps = {
  copy: UseCasesCopy
  /** Service titles by id, shown on each example. */
  serviceTitles: Readonly<Record<string, string>>
  /** Id of the heading that names the list of examples. */
  labelledBy: string
}

// The list is a row on small screens and a column on large ones, so both arrow axes move.
const ARROW_STEPS = new Map([
  ['ArrowRight', 1],
  ['ArrowDown', 1],
  ['ArrowLeft', -1],
  ['ArrowUp', -1],
])

/**
 * Pick a problem, see how it is solved. Tabs with selection following focus; every panel shares
 * one grid cell, so the block keeps the height of the tallest one and switching never moves the page.
 */
export function UseCaseExplorer({ copy, serviceTitles, labelledBy }: UseCaseExplorerProps) {
  const [selected, setSelected] = useState(0)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const baseId = useId()
  const count = copy.items.length

  const select = (index: number) => {
    setSelected(index)
    // Keeps the chosen tab inside the horizontal scroller on small screens.
    tabs.current[index]?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }

  const onKeyDown = (event: KeyboardEvent) => {
    const step = ARROW_STEPS.get(event.key)
    let next: number
    if (step) next = (selected + step + count) % count
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = count - 1
    else return

    event.preventDefault()
    select(next)
    tabs.current[next]?.focus()
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-10">
      <div
        role="tablist"
        aria-labelledby={labelledBy}
        onKeyDown={onKeyDown}
        className="-m-1 flex snap-x snap-proximity scroll-px-1 [scrollbar-width:none] gap-2 overflow-x-auto scroll-smooth p-1 motion-reduce:scroll-auto lg:flex-col lg:overflow-visible"
      >
        {copy.items.map((item, index) => (
          <button
            key={item.title}
            ref={(element) => {
              tabs.current[index] = element
            }}
            type="button"
            role="tab"
            id={`${baseId}-tab-${index}`}
            aria-selected={index === selected}
            tabIndex={index === selected ? 0 : -1}
            onClick={() => select(index)}
            className="group/tab relative flex w-64 flex-none snap-start items-baseline gap-3 rounded-control px-4 py-3 text-left font-medium text-ink-muted transition-colors duration-200 ease-soft before:absolute before:inset-y-3 before:left-0 before:border-l-3 before:border-primary before:opacity-0 before:transition-opacity before:duration-200 hover:bg-surface-subtle hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary aria-selected:bg-surface-muted aria-selected:text-ink aria-selected:before:opacity-100 lg:w-auto"
          >
            <span
              aria-hidden="true"
              className="font-mono text-eyebrow text-ink-subtle group-aria-selected/tab:text-primary"
            >
              {String(index + 1).padStart(2, '0')}
            </span>
            {item.title}
          </button>
        ))}
      </div>
      <div className="grid">
        {copy.items.map((item, index) => {
          const active = index === selected
          return (
            <div
              key={item.title}
              role="tabpanel"
              id={`${baseId}-panel-${index}`}
              aria-labelledby={`${baseId}-tab-${index}`}
              aria-hidden={active ? undefined : true}
              tabIndex={active ? 0 : undefined}
              className={cn(
                'col-start-1 row-start-1 rounded-card transition-[opacity,translate,visibility] ease-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transition-none',
                active ? 'duration-350' : 'invisible translate-y-2 opacity-0 duration-200',
              )}
            >
              <UseCasePanel item={item} copy={copy} serviceTitle={serviceTitles[item.serviceId]} />
            </div>
          )
        })}
      </div>
    </div>
  )
}
