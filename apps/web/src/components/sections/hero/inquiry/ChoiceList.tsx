import type { LucideIcon } from 'lucide-react'
import type { InquiryOption } from '@/data/types'
import { cn } from '@/lib/cn'

export const optionCardClasses =
  'flex min-h-14 items-center gap-3 rounded-card border border-border bg-surface px-4 py-3 text-left font-medium shadow-card transition-colors duration-200 hover:border-border-strong motion-reduce:transition-none'

type ChoiceListProps<Option extends InquiryOption> = {
  options: readonly Option[]
  selected: string | undefined
  iconFor: (id: Option['id']) => LucideIcon
  onSelect: (id: Option['id']) => void
}

/** Single choice: activating an option selects it and advances. */
export function ChoiceList<Option extends InquiryOption>({
  options,
  selected,
  iconFor,
  onSelect,
}: ChoiceListProps<Option>) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {options.map((option) => {
        const Icon = iconFor(option.id)
        return (
          <li key={option.id} className="grid">
            <button
              type="button"
              aria-pressed={option.id === selected}
              // The second click of a double click would land on the next step.
              onClick={(event) => event.detail <= 1 && onSelect(option.id)}
              className={cn(
                optionCardClasses,
                'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary aria-pressed:border-primary aria-pressed:bg-primary-soft',
              )}
            >
              <Icon size={20} aria-hidden="true" className="shrink-0 text-primary" />
              {option.label}
            </button>
          </li>
        )
      })}
    </ul>
  )
}
