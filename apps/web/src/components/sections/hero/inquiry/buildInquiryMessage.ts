import {
  NAME_MAX_LENGTH,
  NOTE_MAX_LENGTH,
  type InquiryAnswers,
} from '@/components/sections/hero/inquiry/inquiryReducer'
import type { InquiryCopy, InquiryOption } from '@/data/types'

const clean = (value: string, maxLength: number) =>
  value
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength)
    // A cut inside an emoji leaves half of it, which `encodeURIComponent` rejects.
    .replace(/[\uD800-\uDBFF]$/, '')
    .trim()

// A replacer function keeps `$&` and friends in user input literal.
const fill = (template: string, token: string, value: string) =>
  template.replace(`{${token}}`, () => value)

const labelOf = (options: readonly InquiryOption[], id: string | undefined) =>
  options.find((option) => option.id === id)?.label ?? ''

function needText({ need, details }: InquiryAnswers, copy: InquiryCopy) {
  const selected = copy.needs.find((option) => option.id === need)
  const labels = (selected?.details ?? [])
    .filter((detail) => details.includes(detail.id))
    .map((detail) => detail.label)
  const suffix = labels.length > 0 ? ` (${labels.join(', ')})` : ''
  return `${selected?.label ?? ''}${suffix}`
}

/** The WhatsApp message for a completed form, in the language of `copy`. */
export function buildInquiryMessage(answers: InquiryAnswers, copy: InquiryCopy): string {
  const { message } = copy
  const name = clean(answers.name, NAME_MAX_LENGTH)
  const team = fill(message.team, 'size', labelOf(copy.sizes, answers.size))
  const timeline = fill(message.timeline, 'timeline', labelOf(copy.timelines, answers.timeline))
  return [
    name ? fill(message.greetingWithName, 'name', name) : message.greeting,
    fill(message.need, 'need', needText(answers, copy)),
    `${team} ${timeline}`,
    clean(answers.note, NOTE_MAX_LENGTH),
  ]
    .filter(Boolean)
    .join('\n')
}
