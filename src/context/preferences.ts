import { createContext, useContext, useEffect } from 'react'
import type { Locale } from '../lib/api'

export type Theme = 'light' | 'dark'

export interface PreferencesContextValue {
  locale: Locale
  setLocale: (next: Locale) => void
  theme: Theme
  toggleTheme: () => void
}

export const PreferencesContext = createContext<PreferencesContextValue | null>(null)

export function usePreferences(): PreferencesContextValue {
  const ctx = useContext(PreferencesContext)
  if (!ctx) {
    throw new Error('usePreferences must be used within PreferencesProvider')
  }
  return ctx
}

export function useDocumentMeta(title: string, description?: string): void {
  useEffect(() => {
    if (title) {
      document.title = title
    }
    if (description) {
      let meta = document.querySelector('meta[name="description"]')
      if (!meta) {
        meta = document.createElement('meta')
        meta.setAttribute('name', 'description')
        document.head.appendChild(meta)
      }
      meta.setAttribute('content', description)
    }
  }, [title, description])
}
