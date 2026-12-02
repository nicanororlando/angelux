import { useReducer, type ReactNode } from 'react'
import { initialInquiry, inquiryReducer } from '@/components/sections/hero/inquiry/inquiryReducer'
import { InquiryStateContext } from '@/components/sections/hero/inquiry/InquiryStateContext'

type InquiryProviderProps = {
  children: ReactNode
}

/** Keeps the answers until a reload. It sits above the locale routes, which remount on a switch. */
export function InquiryProvider({ children }: InquiryProviderProps) {
  const value = useReducer(inquiryReducer, initialInquiry)
  return <InquiryStateContext value={value}>{children}</InquiryStateContext>
}
