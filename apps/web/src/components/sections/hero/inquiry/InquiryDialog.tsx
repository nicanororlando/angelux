import { ArrowLeft, ArrowRight, X } from 'lucide-react'
import { useReducer } from 'react'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from '@/components/shadcn/dialog'
import {
  initialInquiry,
  inquiryReducer,
  INQUIRY_STEPS,
} from '@/components/sections/hero/inquiry/inquiryReducer'
import { InquiryStepContent } from '@/components/sections/hero/inquiry/InquiryStepContent'
import { Button } from '@/components/ui/Button'
import { useCopy } from '@/hooks/useCopy'

// Full screen below `sm`, a centered panel above it.
const contentClasses =
  'top-0 left-0 flex h-dvh max-w-full translate-x-0 translate-y-0 flex-col gap-5 overflow-y-auto rounded-none bg-surface p-5 text-base text-ink motion-reduce:animate-none sm:top-1/2 sm:left-1/2 sm:h-auto sm:max-h-[calc(100dvh-2rem)] sm:max-w-xl sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-card sm:p-8'

/** The hero's primary CTA and the guided form it opens. Answers last until a reload. */
export function InquiryDialog() {
  const { inquiry } = useCopy()
  const [state, dispatch] = useReducer(inquiryReducer, initialInquiry)
  const progressText = inquiry.progress
    .replace('{current}', String(state.step))
    .replace('{total}', String(INQUIRY_STEPS))

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="lime" size="lg" icon={<ArrowRight size={18} />}>
          {inquiry.openLabel}
        </Button>
      </DialogTrigger>
      <DialogContent
        className={contentClasses}
        showCloseButton={false}
        aria-describedby={undefined}
      >
        <div className="flex items-center justify-between gap-3">
          <DialogTitle className="font-mono text-eyebrow text-primary uppercase">
            {inquiry.title}
          </DialogTitle>
          <DialogClose asChild>
            <Button
              variant="ghost"
              size="sm"
              className="size-11 px-0"
              aria-label={inquiry.closeLabel}
            >
              <X size={20} aria-hidden="true" />
            </Button>
          </DialogClose>
        </div>

        <div className="flex flex-col gap-2">
          <p aria-live="polite" className="text-sm text-ink-subtle">
            {progressText}
          </p>
          <progress
            aria-label={inquiry.progressLabel}
            value={state.step}
            max={INQUIRY_STEPS}
            className="h-1.5 w-full appearance-none overflow-hidden rounded-chip bg-surface-muted [&::-moz-progress-bar]:bg-primary [&::-webkit-progress-bar]:bg-surface-muted [&::-webkit-progress-value]:bg-primary"
          />
        </div>

        <InquiryStepContent state={state} dispatch={dispatch} />

        {state.step > 1 && (
          <Button
            variant="ghost"
            size="sm"
            className="h-11 self-start"
            onClick={() => dispatch({ type: 'back' })}
          >
            <ArrowLeft size={16} aria-hidden="true" />
            {inquiry.back}
          </Button>
        )}
      </DialogContent>
    </Dialog>
  )
}
