import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { I18nContext, type Lang } from './context'
import { en } from './en'
import { fi } from './fi'

const messages = { fi, en }
const LANG_KEY = 'om1-lang'

function preferredLanguage(): Lang {
  try {
    const saved = localStorage.getItem(LANG_KEY)
    if (saved === 'fi' || saved === 'en') return saved
  } catch {
    // Storage may be blocked by browser settings.
  }
  return navigator.language.toLowerCase().startsWith('en') ? 'en' : 'fi'
}

export function I18nProvider({ children, initialLang }: { children: ReactNode; initialLang?: Lang }) {
  const [lang, setCurrentLang] = useState<Lang>(() => initialLang ?? preferredLanguage())

  const setLang = useCallback((next: Lang) => {
    setCurrentLang(next)
    try {
      localStorage.setItem(LANG_KEY, next)
    } catch {
      // The selection still works for the current visit.
    }
  }, [])

  // Screen readers and speech synthesis use the page language
  useEffect(() => {
    document.documentElement.lang = lang
    document.title = messages[lang].appName
  }, [lang])

  const value = useMemo(() => ({ lang, t: messages[lang], setLang }), [lang, setLang])
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}
