import type { InquiryNeedId } from '@/data/types'

export const NAME_MAX_LENGTH = 60
export const NOTE_MAX_LENGTH = 280
export const INQUIRY_STEPS = 5

export type InquiryStep = 1 | 2 | 3 | 4 | 5

export type InquiryAnswers = {
  need?: InquiryNeedId
  details: readonly string[]
  size?: string
  timeline?: string
  name: string
  note: string
}

export type InquiryState = InquiryAnswers & {
  step: InquiryStep
  /** Step 2 was submitted with nothing chosen. */
  error: boolean
}

export type InquiryAction =
  | { type: 'select'; field: 'need'; value: InquiryNeedId }
  | { type: 'select'; field: 'size' | 'timeline'; value: string }
  | { type: 'toggle'; detail: string }
  | { type: 'edit'; field: 'name' | 'note'; value: string }
  | { type: 'next' }
  | { type: 'back' }
  | { type: 'reset' }

export const initialInquiry: InquiryState = {
  step: 1,
  details: [],
  name: '',
  note: '',
  error: false,
}

function selectOption(
  state: InquiryState,
  action: Extract<InquiryAction, { type: 'select' }>,
): InquiryState {
  if (action.field === 'need') {
    const details = action.value === state.need ? state.details : []
    const step = action.value === 'unsure' ? 3 : 2
    return { ...state, need: action.value, details, step, error: false }
  }
  const step = action.field === 'size' ? 4 : 5
  return { ...state, [action.field]: action.value, step }
}

function goBack(state: InquiryState): InquiryState {
  if (state.step === 1) return state
  const skipsDetails = state.step === 3 && state.need === 'unsure'
  const step = skipsDetails ? 1 : ((state.step - 1) as InquiryStep)
  return { ...state, step, error: false }
}

function toggleDetail(state: InquiryState, detail: string): InquiryState {
  const details = state.details.includes(detail)
    ? state.details.filter((selected) => selected !== detail)
    : [...state.details, detail]
  return { ...state, details, error: false }
}

// Only step 2 has a "continue" button; the other steps advance on selection.
function goNext(state: InquiryState): InquiryState {
  if (state.step !== 2) return state
  return state.details.length > 0 ? { ...state, step: 3, error: false } : { ...state, error: true }
}

export function inquiryReducer(state: InquiryState, action: InquiryAction): InquiryState {
  switch (action.type) {
    case 'select':
      return selectOption(state, action)
    case 'toggle':
      return toggleDetail(state, action.detail)
    case 'edit':
      return { ...state, [action.field]: action.value }
    case 'next':
      return goNext(state)
    case 'back':
      return goBack(state)
    case 'reset':
      return initialInquiry
  }
}
