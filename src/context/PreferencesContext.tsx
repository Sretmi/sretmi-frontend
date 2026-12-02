import { useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Locale } from '../lib/api'
import { PreferencesContext, type PreferencesContextValue, type Theme } from './preferences'

function resolveInitialLocale(): Locale {
  if (typeof window === 'undefined') {
    return 'en'
  }

  const queryLang = new URLSearchParams(window.location.search).get('lang')?.toLowerCase()
  if (queryLang === 'en' || queryLang === 'tr') {
    return queryLang
  }

  try {
    const stored = localStorage.getItem('sretmi-lang')
    if (stored === 'en' || stored === 'tr') {
      return stored
    }
  } catch {
    // Ignore storage errors
  }

  return 'en'
}

function resolveInitialTheme(): Theme {
  if (typeof window === 'undefined') {
    return 'light'
  }

  try {
    const stored = localStorage.getItem('sretmi-theme')
    if (stored === 'dark' || stored === 'light') {
      return stored
    }
  } catch {
    // Ignore storage errors
  }

  return 'light'
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(resolveInitialLocale)
  const [theme, setTheme] = useState<Theme>(resolveInitialTheme)

  useEffect(() => {
    document.documentElement.lang = locale
    try {
      localStorage.setItem('sretmi-lang', locale)
    } catch {
      // Ignore storage errors
    }
  }, [locale])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    try {
      localStorage.setItem('sretmi-theme', theme)
    } catch {
      // Ignore storage errors
    }
  }, [theme])

  const value = useMemo<PreferencesContextValue>(
    () => ({
      locale,
      setLocale: (next: Locale) => setLocaleState(next),
      theme,
      toggleTheme: () => setTheme((prev) => (prev === 'light' ? 'dark' : 'light')),
    }),
    [locale, theme],
  )

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>
}
