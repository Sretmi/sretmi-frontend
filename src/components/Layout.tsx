import { useEffect, useState } from 'react'
import { Link, Outlet, useLocation } from 'react-router'
import { usePreferences } from '../context/preferences'
import { trackEvent, type SiteInfo } from '../lib/api'
import { getCopy } from '../lib/i18n'
import { BrandMark } from './BrandMark'

const CURRENT_YEAR = new Date().getFullYear()

interface LayoutProps {
  site: SiteInfo | null
}

export function Layout({ site }: LayoutProps) {
  const { locale, setLocale, theme, toggleTheme } = usePreferences()
  const t = getCopy(locale)
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    trackEvent('page_view', location.pathname, locale)
  }, [location.pathname, locale])

  useEffect(() => {
    if (location.hash) {
      const targetId = location.hash.replace('#', '')
      const timer = window.setTimeout(() => {
        const el = document.getElementById(targetId)
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' })
        }
      }, 60)
      return () => window.clearTimeout(timer)
    }
    window.scrollTo({ top: 0 })
    return undefined
  }, [location.pathname, location.hash])

  const navItems = [
    { label: t.nav.about, to: '/#about', active: location.pathname === '/' && location.hash === '#about' },
    { label: t.nav.experience, to: '/experience', active: location.pathname === '/experience' },
    { label: t.nav.projects, to: '/projects', active: location.pathname.startsWith('/projects') },
    { label: t.nav.certificates, to: '/certificates', active: location.pathname === '/certificates' },
    { label: t.nav.contact, to: '/#contact', active: location.pathname === '/' && location.hash === '#contact' },
  ]

  return (
    <div className="flex min-h-screen flex-col bg-surface text-ink transition-colors duration-200">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-brand focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        {t.skipToContent}
      </a>

      <header className="sticky top-0 z-40 border-b border-line bg-surface-elevated/85 backdrop-blur-md dark:bg-surface/90">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-base font-semibold tracking-[-0.02em] text-ink"
          >
            <BrandMark className="h-7 w-7 text-brand" />
            <span>SRETMI</span>
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-7 md:flex">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`text-sm font-medium transition-colors ${
                  item.active ? 'text-brand-text' : 'text-ink-muted hover:text-ink'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <div
              role="group"
              aria-label="Language switcher"
              className="inline-flex rounded-lg border border-line bg-surface-muted p-0.5 font-mono text-xs font-medium"
            >
              <button
                type="button"
                onClick={() => setLocale('en')}
                aria-pressed={locale === 'en'}
                className={`rounded-md px-2.5 py-1 transition-colors ${
                  locale === 'en'
                    ? 'bg-brand text-white'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLocale('tr')}
                aria-pressed={locale === 'tr'}
                className={`rounded-md px-2.5 py-1 transition-colors ${
                  locale === 'tr'
                    ? 'bg-brand text-white'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                TR
              </button>
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'light' ? t.theme.toDark : t.theme.toLight}
              title={theme === 'light' ? t.theme.toDark : t.theme.toLight}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface-muted text-ink-muted transition-colors hover:border-brand/40 hover:text-ink"
            >
              {theme === 'light' ? (
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"
                  />
                </svg>
              ) : (
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <circle cx="12" cy="12" r="4" />
                  <path
                    strokeLinecap="round"
                    d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41"
                  />
                </svg>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label="Toggle navigation menu"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface-muted text-ink-muted md:hidden"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                {mobileOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 7h16M4 12h16M4 17h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {mobileOpen && (
          <nav aria-label="Mobile" className="border-t border-line bg-surface px-4 py-3 md:hidden">
            <div className="flex flex-col space-y-2">
              {navItems.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-lg px-3 py-2 text-sm font-medium ${
                    item.active
                      ? 'bg-brand-subtle text-brand-text'
                      : 'text-ink-muted hover:bg-surface-muted hover:text-ink'
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </nav>
        )}
      </header>

      <main id="main-content" className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-line bg-surface-muted">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 py-8 text-xs text-ink-muted sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-ink">{site?.full_name || 'Güven AKINCI (Sretmi)'}</span>
            <span>&middot;</span>
            <span>
              &copy; {CURRENT_YEAR} SRETMI. {t.common.rights}
            </span>
          </div>
          <div className="flex items-center gap-5">
            {site?.github_url && (
              <a
                href={site.github_url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium transition-colors hover:text-brand-text"
              >
                GitHub
              </a>
            )}
            {site?.linkedin_url && (
              <a
                href={site.linkedin_url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium transition-colors hover:text-brand-text"
              >
                LinkedIn
              </a>
            )}
            {site?.email && (
              <a
                href={`mailto:${site.email}`}
                className="font-medium transition-colors hover:text-brand-text"
              >
                {site.email}
              </a>
            )}
          </div>
        </div>
      </footer>
    </div>
  )
}
