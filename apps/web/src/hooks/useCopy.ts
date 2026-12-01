import { useLocale } from '@/app/locale/useLocale'
import { dictionaries } from '@/data/dictionaries'

/** The copy of the active locale; components never hard-code user-facing text. */
export const useCopy = () => dictionaries[useLocale()]
