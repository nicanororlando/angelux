const NUMBER_PATTERN = /^\d{8,15}$/

/** A click-to-chat link. Throws on a malformed number, which tests and the build catch. */
export function buildWhatsAppUrl(number: string, message: string): string {
  if (!NUMBER_PATTERN.test(number)) {
    throw new Error('Invalid WhatsApp number')
  }
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`
}
