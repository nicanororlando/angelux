import { describe, expect, it } from 'vitest'
import {
  initialInquiry,
  inquiryReducer,
  type InquiryAction,
} from '@/components/sections/hero/inquiry/inquiryReducer'

const run = (...actions: InquiryAction[]) => actions.reduce(inquiryReducer, initialInquiry)

const chooseNeed = { type: 'select', field: 'need', value: 'automate' } as const
const chooseSales = { type: 'toggle', detail: 'sales' } as const
const next = { type: 'next' } as const
const back = { type: 'back' } as const
const toTeam: InquiryAction[] = [chooseNeed, chooseSales, next]
const toEnd: InquiryAction[] = [
  ...toTeam,
  { type: 'select', field: 'size', value: 'solo' },
  { type: 'select', field: 'timeline', value: 'asap' },
]

describe('inquiryReducer', () => {
  it('advances on each single choice and keeps the answers', () => {
    expect(run(chooseNeed).step).toBe(2)
    expect(run(...toTeam).step).toBe(3)
    expect(run(...toEnd)).toMatchObject({
      step: 5,
      need: 'automate',
      details: ['sales'],
      size: 'solo',
      timeline: 'asap',
    })
  })

  it('toggles details on and off', () => {
    expect(run(chooseNeed, chooseSales).details).toEqual(['sales'])
    expect(run(chooseNeed, chooseSales, chooseSales).details).toEqual([])
  })

  it('flags step 2 with nothing chosen, and clears the flag on a choice', () => {
    expect(run(chooseNeed, next)).toMatchObject({ step: 2, error: true })
    expect(run(chooseNeed, next, chooseSales).error).toBe(false)
  })

  it('skips step 2 for unsure, forwards and backwards', () => {
    const unsure = { type: 'select', field: 'need', value: 'unsure' } as const
    expect(run(unsure).step).toBe(3)
    expect(run(unsure, back).step).toBe(1)
  })

  it('goes back one step and stays on the first', () => {
    expect(run(...toTeam, back).step).toBe(2)
    expect(run(...toEnd, back).step).toBe(4)
    expect(run(back).step).toBe(1)
    expect(run(chooseNeed, next, back)).toMatchObject({ step: 1, error: false })
  })

  it('clears the details only when the need changes', () => {
    const toFirst: InquiryAction[] = [...toTeam, back, back]
    expect(run(...toFirst, chooseNeed).details).toEqual(['sales'])
    expect(run(...toFirst, { type: 'select', field: 'need', value: 'improve' }).details).toEqual([])
  })

  it('stores the optional name and note without moving', () => {
    const state = run(
      ...toEnd,
      { type: 'edit', field: 'name', value: 'Ana' },
      { type: 'edit', field: 'note', value: 'Urgente' },
    )
    expect(state).toMatchObject({ step: 5, name: 'Ana', note: 'Urgente' })
  })

  it('resets every answer', () => {
    expect(run(...toEnd, { type: 'reset' })).toEqual(initialInquiry)
  })
})
