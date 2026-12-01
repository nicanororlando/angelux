import { useContext } from 'react'
import { LocaleContext } from '@/app/locale/LocaleContext'

export const useLocale = () => useContext(LocaleContext)
