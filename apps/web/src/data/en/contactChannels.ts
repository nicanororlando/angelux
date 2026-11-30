import type { ContactChannel } from '@/data/types'

// Channels render only once an href is set.
export const contactChannels: readonly ContactChannel[] = [
  { kind: 'whatsapp', label: 'WhatsApp' },
  { kind: 'email', label: 'Email' },
  { kind: 'linkedin', label: 'LinkedIn' },
  { kind: 'instagram', label: 'Instagram' },
]
