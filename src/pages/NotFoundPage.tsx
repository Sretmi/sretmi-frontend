import { Link } from 'react-router'
import { useDocumentMeta, usePreferences } from '../context/preferences'
import { getCopy } from '../lib/i18n'

export function NotFoundPage() {
  const { locale } = usePreferences()
  const t = getCopy(locale)

  useDocumentMeta(`404 — ${t.notFound.title}`, t.notFound.description)

  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-28 text-center sm:px-6">
      <p className="font-mono text-sm font-medium tracking-[0.2em] text-brand-text">{t.notFound.code}</p>
      <h1 className="mt-3 text-3xl font-medium tracking-[-0.025em] text-ink sm:text-4xl">
        {t.notFound.title}
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-ink-muted">{t.notFound.description}</p>
      <Link
        to="/"
        className="mt-8 inline-flex items-center rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-hover"
      >
        {t.notFound.backHome}
      </Link>
    </div>
  )
}
