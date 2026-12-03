import { createContext, useContext, type Dispatch } from 'react'
import type { InquiryAction, InquiryState } from '@/components/sections/hero/inquiry/inquiryReducer'

export const InquiryStateContext = createContext<
  readonly [InquiryState, Dispatch<InquiryAction>] | null
>(null)

/** The form's answers, held by `InquiryProvider`. */
export function useInquiryState() {
  const value = useContext(InquiryStateContext)
  if (!value) throw new Error('useInquiryState needs an InquiryProvider')
  return value
}
