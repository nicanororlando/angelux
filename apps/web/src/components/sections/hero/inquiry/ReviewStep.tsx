import { Send } from 'lucide-react'
import { useId, type Dispatch } from 'react'
import { buildInquiryMessage } from '@/components/sections/hero/inquiry/buildInquiryMessage'
import {
  NAME_MAX_LENGTH,
  NOTE_MAX_LENGTH,
  type InquiryAction,
  type InquiryState,
} from '@/components/sections/hero/inquiry/inquiryReducer'
import { StepHeading } from '@/components/sections/hero/inquiry/StepHeading'
import { Button } from '@/components/ui/Button'
import { TextField } from '@/components/ui/TextField'
import { WHATSAPP_NUMBER } from '@/data/contact'
import { useCopy } from '@/hooks/useCopy'
import { buildWhatsAppUrl } from '@/lib/whatsapp'

type ReviewStepProps = {
  state: InquiryState
  dispatch: Dispatch<InquiryAction>
}

/** Optional name and note, the message preview, and the WhatsApp link. */
export function ReviewStep({ state, dispatch }: ReviewStepProps) {
  const { inquiry } = useCopy()
  const headingId = useId()
  const message = buildInquiryMessage(state, inquiry)

  return (
    <div className="flex flex-col gap-4">
      <StepHeading id={headingId}>{inquiry.finalQuestion}</StepHeading>
      <TextField
        label={inquiry.nameLabel}
        name="name"
        autoComplete="given-name"
        maxLength={NAME_MAX_LENGTH}
        value={state.name}
        onChange={(event) => dispatch({ type: 'edit', field: 'name', value: event.target.value })}
      />
      <TextField
        label={inquiry.noteLabel}
        name="note"
        multiline
        rows={2}
        maxLength={NOTE_MAX_LENGTH}
        value={state.note}
        onChange={(event) => dispatch({ type: 'edit', field: 'note', value: event.target.value })}
      />
      <figure className="flex flex-col gap-2 rounded-card bg-surface-muted p-4">
        <figcaption className="text-sm font-medium text-ink-muted">
          {inquiry.previewLabel}
        </figcaption>
        <blockquote className="text-sm break-words whitespace-pre-line">{message}</blockquote>
      </figure>
      <Button
        href={buildWhatsAppUrl(WHATSAPP_NUMBER, message)}
        target="_blank"
        rel="noopener noreferrer"
        size="lg"
        icon={<Send size={18} />}
      >
        {inquiry.send} <span className="sr-only">{inquiry.newTabHint}</span>
      </Button>
      <Button
        variant="outline"
        size="sm"
        className="h-11 self-center"
        onClick={() => dispatch({ type: 'reset' })}
      >
        {inquiry.restart}
      </Button>
    </div>
  )
}
