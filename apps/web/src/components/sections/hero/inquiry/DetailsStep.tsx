import { useId, type Dispatch } from 'react'
import { optionCardClasses } from '@/components/sections/hero/inquiry/ChoiceList'
import type { InquiryAction, InquiryState } from '@/components/sections/hero/inquiry/inquiryReducer'
import { StepHeading } from '@/components/sections/hero/inquiry/StepHeading'
import { Button } from '@/components/ui/Button'
import type { InquiryNeed } from '@/data/types'
import { useCopy } from '@/hooks/useCopy'
import { cn } from '@/lib/cn'

type DetailsStepProps = {
  need: InquiryNeed
  state: InquiryState
  dispatch: Dispatch<InquiryAction>
}

/** Multiple choice: checkboxes styled as cards, at least one required. */
export function DetailsStep({ need, state, dispatch }: DetailsStepProps) {
  const { inquiry } = useCopy()
  const id = useId()
  const headingId = `${id}-heading`
  const hintId = `${id}-hint`
  const errorId = `${id}-error`

  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault()
        dispatch({ type: 'next' })
      }}
    >
      <StepHeading id={headingId}>{need.question ?? ''}</StepHeading>
      <p id={hintId} className="text-sm text-ink-subtle">
        {inquiry.detailsHint}
      </p>
      <fieldset
        aria-labelledby={headingId}
        aria-describedby={state.error ? `${hintId} ${errorId}` : hintId}
        className="grid gap-3 sm:grid-cols-2"
      >
        {need.details.map((detail) => (
          <label
            key={detail.id}
            className={cn(
              optionCardClasses,
              'cursor-pointer has-checked:border-primary has-checked:bg-primary-soft has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary',
            )}
          >
            <input
              type="checkbox"
              className="size-5 shrink-0 accent-primary outline-none"
              checked={state.details.includes(detail.id)}
              onChange={() => dispatch({ type: 'toggle', detail: detail.id })}
            />
            {detail.label}
          </label>
        ))}
      </fieldset>
      {state.error && (
        <p id={errorId} role="alert" className="text-sm text-error">
          {inquiry.detailsError}
        </p>
      )}
      <Button type="submit" className="w-full sm:w-auto sm:self-end">
        {inquiry.continue}
      </Button>
    </form>
  )
}
