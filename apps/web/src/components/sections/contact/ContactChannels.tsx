import { MessageCircle } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { useCopy } from '@/hooks/useCopy'

/** The live contact channels of the contact section. */
export function ContactChannels() {
  const { contactChannels, inquiry, uiLabels } = useCopy()

  return (
    <ul aria-label={uiLabels.contactChannels} className="flex flex-wrap justify-center gap-3">
      {contactChannels
        .filter((channel) => channel.href)
        .map((channel) => (
          <li key={channel.kind}>
            <Button
              href={channel.href!}
              target="_blank"
              rel="noopener noreferrer"
              variant="outline"
              icon={<MessageCircle size={18} />}
            >
              {channel.label}
              {channel.kind === 'whatsapp' && ' '}
              {channel.kind === 'whatsapp' && <span className="sr-only">{inquiry.newTabHint}</span>}
            </Button>
          </li>
        ))}
    </ul>
  )
}
