import { clsx, type ClassValue } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'
import { tokens } from '@/styles/tokens'

// Teach tailwind-merge the Angelux token classes; otherwise `text-display` and `text-ink`
// look like the same group and one of them is dropped.
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      'font-size': [{ text: Object.keys(tokens.text) }],
      rounded: [{ rounded: Object.keys(tokens.radius) }],
      shadow: [{ shadow: Object.keys(tokens.shadow) }],
    },
  },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
