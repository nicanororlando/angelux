import {
  Bot,
  Calendar,
  Code,
  HelpCircle,
  ShoppingCart,
  Sparkles,
  TrendingUp,
  Users,
  type LucideIcon,
} from 'lucide-react'
import { useId, type Dispatch } from 'react'
import { ChoiceList } from '@/components/sections/hero/inquiry/ChoiceList'
import { DetailsStep } from '@/components/sections/hero/inquiry/DetailsStep'
import type { InquiryAction, InquiryState } from '@/components/sections/hero/inquiry/inquiryReducer'
import { ReviewStep } from '@/components/sections/hero/inquiry/ReviewStep'
import { StepHeading } from '@/components/sections/hero/inquiry/StepHeading'
import { WHATSAPP_NUMBER } from '@/data/contact'
import type { InquiryNeedId } from '@/data/types'
import { useCopy } from '@/hooks/useCopy'
import { buildWhatsAppUrl } from '@/lib/whatsapp'

const needIcons: Record<InquiryNeedId, LucideIcon> = {
  automate: Bot,
  improve: TrendingUp,
  'sell-online': ShoppingCart,
  'custom-software': Code,
  'ai-assistant': Sparkles,
  unsure: HelpCircle,
}

type InquiryStepContentProps = {
  state: InquiryState
  dispatch: Dispatch<InquiryAction>
}

function NeedStep({ state, dispatch }: InquiryStepContentProps) {
  const { inquiry } = useCopy()
  const headingId = useId()

  return (
    <div className="flex flex-col gap-4">
      <StepHeading id={headingId}>{inquiry.needQuestion}</StepHeading>
      <ChoiceList
        options={inquiry.needs}
        selected={state.need}
        iconFor={(id) => needIcons[id]}
        onSelect={(value) => dispatch({ type: 'select', field: 'need', value })}
      />
      <a
        href={buildWhatsAppUrl(WHATSAPP_NUMBER, inquiry.directMessage)}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-11 items-center self-center rounded-chip text-primary underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        {inquiry.direct} <span className="sr-only">{inquiry.newTabHint}</span>
      </a>
    </div>
  )
}

type ShortChoiceStepProps = InquiryStepContentProps & { field: 'size' | 'timeline' }

function ShortChoiceStep({ field, state, dispatch }: ShortChoiceStepProps) {
  const { inquiry } = useCopy()
  const headingId = useId()
  const isSize = field === 'size'

  return (
    <div className="flex flex-col gap-4">
      <StepHeading id={headingId}>
        {isSize ? inquiry.sizeQuestion : inquiry.timelineQuestion}
      </StepHeading>
      <ChoiceList
        options={isSize ? inquiry.sizes : inquiry.timelines}
        selected={state[field]}
        iconFor={() => (isSize ? Users : Calendar)}
        onSelect={(value) => dispatch({ type: 'select', field, value })}
      />
    </div>
  )
}

/** The body of the current step; each step is keyed so its heading remounts and takes focus. */
export function InquiryStepContent({ state, dispatch }: InquiryStepContentProps) {
  const { inquiry } = useCopy()
  const need = inquiry.needs.find((option) => option.id === state.need)
  const shared = { state, dispatch }

  switch (state.step) {
    case 1:
      return <NeedStep key="need" {...shared} />
    case 2:
      return need ? <DetailsStep key="details" need={need} {...shared} /> : null
    case 3:
      return <ShortChoiceStep key="size" field="size" {...shared} />
    case 4:
      return <ShortChoiceStep key="timeline" field="timeline" {...shared} />
    case 5:
      return <ReviewStep key="review" {...shared} />
  }
}
