import { WHATSAPP_NUMBER } from '@/data/contact'
import { inquiry } from '@/data/es/inquiry'
import type { ContactChannel } from '@/data/types'
import { buildWhatsAppUrl } from '@/lib/whatsapp'

// Channels render only once an href is set.
export const contactChannels: readonly ContactChannel[] = [
  {
    kind: 'whatsapp',
    label: 'WhatsApp',
    href: buildWhatsAppUrl(WHATSAPP_NUMBER, inquiry.directMessage),
  },
  { kind: 'email', label: 'Correo electrónico' },
  { kind: 'linkedin', label: 'LinkedIn' },
  { kind: 'instagram', label: 'Instagram' },
]
