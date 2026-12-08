import { useEffect, useState } from 'react'
import { useDocumentMeta, usePreferences } from '../context/preferences'
import type { CertificateItem, Locale, SiteResponse } from '../lib/api'
import { getCopy } from '../lib/i18n'

interface CertificatesPageProps {
  data: SiteResponse | null
  loading: boolean
}

function formatIssueDate(value: string | null, locale: Locale): string {
  if (!value) {
    return ''
  }

  const parsed = new Date(`${value}T00:00:00`)
  if (Number.isNaN(parsed.getTime())) {
    return value
  }

  return new Intl.DateTimeFormat(locale === 'tr' ? 'tr-TR' : 'en-GB', {
    month: 'long',
    year: 'numeric',
  }).format(parsed)
}

export function CertificatesPage({ data, loading }: CertificatesPageProps) {
  const { locale } = usePreferences()
  const t = getCopy(locale)
  const [selected, setSelected] = useState<CertificateItem | null>(null)

  useDocumentMeta(`${t.certificates.title} — SRETMI`, t.certificates.subtitle)

  useEffect(() => {
    if (!selected) {
      return undefined
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelected(null)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [selected])

  const certificates = data?.certificates ?? []
  const featured = certificates.find((item) => item.is_featured) ?? certificates[0] ?? null
  const others = featured ? certificates.filter((item) => item.id !== featured.id) : []

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <header className="max-w-3xl">
        <p className="font-mono text-xs font-medium tracking-[0.14em] text-brand-text uppercase">
          {t.certificates.eyebrow}
        </p>
        <h1 className="mt-2 text-3xl font-medium tracking-[-0.025em] text-ink sm:text-4xl">
          {t.certificates.title}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-ink-muted">{t.certificates.subtitle}</p>
      </header>

      {loading && certificates.length === 0 ? (
        <p className="mt-10 text-sm text-ink-muted">{t.common.loading}</p>
      ) : certificates.length === 0 ? (
        <div className="mt-10 rounded-xl border border-dashed border-line bg-surface-muted p-8 text-sm text-ink-muted">
          {t.certificates.empty}
        </div>
      ) : (
        <div className="mt-12 space-y-14">
          {featured ? (
            <section aria-label={t.certificates.featuredBadge}>
              <article className="card-surface overflow-hidden rounded-2xl">
                <div className="grid lg:grid-cols-12">
                  <button
                    type="button"
                    onClick={() => setSelected(featured)}
                    className="group relative flex aspect-4/3 w-full items-center justify-center overflow-hidden border-b border-line bg-surface-muted p-4 text-left lg:col-span-6 lg:border-r lg:border-b-0"
                  >
                    {featured.image_url ? (
                      <img
                        src={featured.image_url}
                        alt={featured.title}
                        className="h-full w-full rounded-lg object-contain transition-transform duration-300 group-hover:scale-[1.02]"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center rounded-lg border border-dashed border-line bg-surface p-6 text-center">
                        <span className="font-mono text-xs uppercase tracking-[0.12em] text-brand-text">
                          {featured.credential_id || 'C2'}
                        </span>
                        <span className="mt-2 text-sm text-ink-muted">{t.certificates.noImage}</span>
                      </div>
                    )}
                  </button>

                  <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-6">
                    <div>
                      <p className="inline-flex items-center gap-2 rounded-full border border-brand/25 bg-brand-subtle px-3 py-1 font-mono text-[11px] font-medium tracking-wide text-brand-text dark:border-line dark:bg-surface-muted">
                        <span className="h-1.5 w-1.5 rounded-full bg-brand" aria-hidden="true" />
                        <span>{t.certificates.featuredBadge}</span>
                      </p>

                      <h2 className="mt-4 text-2xl font-medium tracking-[-0.025em] text-ink sm:text-3xl">
                        {featured.title}
                      </h2>

                      <dl className="mt-6 space-y-3 border-t border-line pt-5 text-sm">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <dt className="font-mono text-xs uppercase tracking-[0.1em] text-ink-muted">
                            {t.certificates.issuedBy}
                          </dt>
                          <dd className="font-medium text-ink">{featured.issuer}</dd>
                        </div>

                        {featured.issue_date ? (
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <dt className="font-mono text-xs uppercase tracking-[0.1em] text-ink-muted">
                              {locale === 'tr' ? 'Tarih' : 'Issued'}
                            </dt>
                            <dd className="font-mono text-xs font-medium text-ink">
                              {formatIssueDate(featured.issue_date, locale)}
                            </dd>
                          </div>
                        ) : null}

                        {featured.credential_id ? (
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <dt className="font-mono text-xs uppercase tracking-[0.1em] text-ink-muted">
                              {t.certificates.credentialId}
                            </dt>
                            <dd className="rounded-md border border-line bg-surface-muted px-2 py-0.5 font-mono text-xs font-medium text-ink">
                              {featured.credential_id}
                            </dd>
                          </div>
                        ) : null}
                      </dl>
                    </div>

                    <div className="mt-8 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setSelected(featured)}
                        className="inline-flex items-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-hover"
                      >
                        <span>{t.certificates.viewCertificate}</span>
                      </button>

                      {featured.credential_url ? (
                        <a
                          href={featured.credential_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="card-surface inline-flex items-center gap-1.5 rounded-lg px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-brand/50"
                        >
                          <span>{t.certificates.verify}</span>
                          <span aria-hidden="true">↗</span>
                        </a>
                      ) : null}
                    </div>
                  </div>
                </div>
              </article>
            </section>
          ) : null}

          {others.length > 0 ? (
            <section>
              <h2 className="text-xl font-medium tracking-[-0.02em] text-ink sm:text-2xl">
                {t.certificates.otherTitle}
              </h2>

              <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {others.map((cert) => (
                  <article
                    key={cert.id}
                    className="card-surface group flex flex-col justify-between overflow-hidden rounded-xl transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/50"
                  >
                    <div>
                      <button
                        type="button"
                        onClick={() => setSelected(cert)}
                        className="flex aspect-4/3 w-full items-center justify-center overflow-hidden border-b border-line bg-surface-muted p-3 text-left"
                      >
                        {cert.image_url ? (
                          <img
                            src={cert.image_url}
                            alt={cert.title}
                            loading="lazy"
                            className="h-full w-full rounded object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                          />
                        ) : (
                          <span className="font-mono text-xs text-ink-muted">
                            {t.certificates.noImage}
                          </span>
                        )}
                      </button>

                      <div className="p-5">
                        <p className="font-mono text-[11px] font-medium tracking-[0.08em] text-brand-text uppercase">
                          {cert.issuer}
                        </p>
                        <h3 className="mt-1.5 text-base font-medium tracking-[-0.015em] text-ink">
                          {cert.title}
                        </h3>
                        <div className="mt-3 flex flex-wrap items-center gap-2 font-mono text-xs text-ink-muted">
                          {cert.issue_date ? (
                            <span>{formatIssueDate(cert.issue_date, locale)}</span>
                          ) : null}
                          {cert.credential_id ? (
                            <span className="rounded border border-line bg-surface-muted px-1.5 py-0.5 text-[11px]">
                              {cert.credential_id}
                            </span>
                          ) : null}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-line px-5 py-3 font-mono text-xs font-medium">
                      <button
                        type="button"
                        onClick={() => setSelected(cert)}
                        className="text-brand-text transition-colors hover:underline"
                      >
                        {t.certificates.viewCertificate}
                      </button>

                      {cert.credential_url ? (
                        <a
                          href={cert.credential_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-ink-muted transition-colors hover:text-ink"
                        >
                          <span>{t.certificates.verify}</span>
                          <span aria-hidden="true">↗</span>
                        </a>
                      ) : null}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ) : null}
        </div>
      )}

      {selected ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selected.title}
          onClick={() => setSelected(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-line bg-surface-elevated shadow-2xl"
          >
            <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-3.5">
              <div className="min-w-0">
                <p className="truncate font-mono text-[11px] font-medium tracking-[0.08em] text-brand-text uppercase">
                  {selected.issuer}
                </p>
                <h3 className="truncate text-sm font-medium text-ink sm:text-base">
                  {selected.title}
                </h3>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {selected.credential_url ? (
                  <a
                    href={selected.credential_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg bg-brand px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-brand-hover"
                  >
                    <span>{t.certificates.verify}</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                ) : null}
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  aria-label={t.certificates.closePreview}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface text-sm font-semibold text-ink transition-colors hover:border-brand/50"
                >
                  ✕
                </button>
              </div>
            </div>

            <div className="flex flex-1 items-center justify-center overflow-auto bg-surface-muted p-4 sm:p-6">
              {selected.image_url ? (
                <img
                  src={selected.image_url}
                  alt={selected.title}
                  className="max-h-[76vh] max-w-full rounded-lg object-contain"
                />
              ) : (
                <p className="py-16 text-sm text-ink-muted">{t.certificates.noImage}</p>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
