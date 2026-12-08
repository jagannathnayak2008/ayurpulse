import {
  ReactNode,
  createContext,
  useCallback,
  useContext,
  useState,
} from 'react'
import { TranslationKey, en } from './en'
import { hi } from './hi'
import { or } from './or'

export type AppLanguage = 'en' | 'hi' | 'or'

export const APP_LANGUAGES: readonly { code: AppLanguage; label: string }[] = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'हिन्दी' },
  { code: 'or', label: 'ଓଡ଼ିଆ' },
] as const

const STORAGE_KEY = 'ayurpulse_language_v1'

const TRANSLATIONS: Record<
  AppLanguage,
  Partial<Record<TranslationKey, string>>
> = {
  en,
  hi,
  or,
}

function readStoredLanguage(): AppLanguage {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw === 'en' || raw === 'hi' || raw === 'or') {
      return raw
    }
  } catch {
    // Ignore storage errors (e.g., private browsing / disabled storage)
  }
  return 'en'
}

interface LanguageContextValue {
  language: AppLanguage
  setLanguage: (next: AppLanguage) => void
  t: (key: TranslationKey, vars?: Record<string, string | number>) => string
}

const LanguageContext = createContext<LanguageContextValue | null>(null)

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<AppLanguage>(() =>
    readStoredLanguage()
  )

  const setLanguage = useCallback((next: AppLanguage) => {
    setLanguageState(next)
    try {
      window.localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // Ignore storage errors
    }
  }, [])

  const t = useCallback(
    (key: TranslationKey, vars?: Record<string, string | number>): string => {
      const template = TRANSLATIONS[language][key] ?? en[key] ?? key
      if (!vars) return template

      return template.replace(/\{(\w+)\}/g, (_, name: string) =>
        Object.prototype.hasOwnProperty.call(vars, name)
          ? String(vars[name])
          : `{${name}}`
      )
    },
    [language]
  )

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useTranslation(): LanguageContextValue {
  const ctx = useContext(LanguageContext)
  if (!ctx) {
    throw new Error('useTranslation must be used inside a LanguageProvider')
  }
  return ctx
}
