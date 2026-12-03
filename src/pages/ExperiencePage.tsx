import { useState } from 'react'
import { useDocumentMeta, usePreferences } from '../context/preferences'
import { trackEvent, type SiteResponse } from '../lib/api'
import { getCopy } from '../lib/i18n'

interface ExperiencePageProps {
  data: SiteResponse | null
  loading: boolean
}

function formatMonthYear(iso: string | null, locale: 'en' | 'tr', fallback: string): string {
  if (!iso) {
    return fallback
  }
  const [year, month] = iso.split('-')
  if (!year || !month) {
    return iso
  }
  const date = new Date(Number(year), Number(month) - 1, 1)
  return new Intl.DateTimeFormat(locale === 'tr' ? 'tr-TR' : 'en-US', {
    month: 'short',
    year: 'numeric',
  }).format(date)
}

export function ExperiencePage({ data, loading }: ExperiencePageProps) {
  const { locale } = usePreferences()
  const t = getCopy(locale)
  const [showPreview, setShowPreview] = useState(false)

  const site = data?.site ?? null
  const experiences = data?.experiences ?? []
  const workItems = experiences.filter((item) => item.type === 'work')
  const educationItems = experiences.filter((item) => item.type === 'education')

  useDocumentMeta(`${t.experience.title} — SRETMI`, t.experience.subtitle)

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-line pb-8">
        <div>
          <p className="font-mono text-xs font-medium tracking-[0.14em] text-brand-text uppercase">
            {t.experience.eyebrow}
          </p>
          <h1 className="mt-2 text-3xl font-medium tracking-[-0.025em] text-ink sm:text-4xl">
            {t.experience.title}
          </h1>
          <p className="mt-2 text-sm text-ink-muted">{t.experience.subtitle}</p>
        </div>

        {site?.cv_url ? (
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                const next = !showPreview
                setShowPreview(next)
                if (next) {
                  trackEvent('cv_view', '/experience', locale)
                }
              }}
              className="inline-flex items-center rounded-lg border border-line bg-surface-elevated px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-brand/50"
            >
              {t.experience.viewPdf}
            </button>
            <a
              href={site.cv_url}
              download
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent('cv_download', '/experience', locale)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-brand-hover"
            >
              <span>{t.experience.downloadPdf}</span>
              <span aria-hidden="true">&darr;</span>
            </a>
          </div>
        ) : (
          <p className="text-xs font-medium text-ink-muted">{t.experience.noCv}</p>
        )}
      </div>

      {showPreview && site?.cv_url && (
        <div className="mt-8 overflow-hidden rounded-xl border border-line bg-surface-muted">
          <iframe
            src={site.cv_url}
            title="Curriculum Vitae PDF Preview"
            className="h-[720px] w-full"
          />
        </div>
      )}

      {loading && experiences.length === 0 ? (
        <p className="mt-12 text-sm text-ink-muted">{t.common.loading}</p>
      ) : experiences.length === 0 ? (
        <div className="mt-12 rounded-xl border border-dashed border-line bg-surface-muted p-8 text-sm text-ink-muted">
          {t.experience.empty}
        </div>
      ) : (
        <div className="mt-12 space-y-14">
          {workItems.length > 0 && (
            <section aria-labelledby="work-heading">
              <h2
                id="work-heading"
                className="font-mono text-xs font-medium tracking-[0.14em] text-brand-text uppercase"
              >
                {t.experience.workTitle}
              </h2>
              <div className="mt-6 space-y-6 border-l-2 border-line pl-6">
                {workItems.map((item) => (
                  <article key={item.id} className="card-surface relative rounded-xl p-6">
                    <span
                      className="absolute top-7 -left-[31px] h-3 w-3 rounded-full border-2 border-surface bg-brand"
                      aria-hidden="true"
                    />
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-base font-medium tracking-[-0.015em] text-ink">{item.role}</h3>
                      <span className="font-mono text-xs font-medium text-ink-muted">
                        {formatMonthYear(item.start_date, locale, '')} &ndash;{' '}
                        {formatMonthYear(item.end_date, locale, t.experience.present)}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-medium text-brand-text">
                      {item.organization}
                      {item.location ? ` · ${item.location}` : ''}
                    </p>
                    <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink-muted">
                      {item.description}
                    </p>
                  </article>
                ))}
              </div>
            </section>
          )}

          {educationItems.length > 0 && (
            <section aria-labelledby="edu-heading">
              <h2
                id="edu-heading"
                className="font-mono text-xs font-medium tracking-[0.14em] text-brand-text uppercase"
              >
                {t.experience.educationTitle}
              </h2>
              <div className="mt-6 space-y-6 border-l-2 border-line pl-6">
                {educationItems.map((item) => (
                  <article key={item.id} className="card-surface relative rounded-xl p-6">
                    <span
                      className="absolute top-7 -left-[31px] h-3 w-3 rounded-full border-2 border-surface bg-brand"
                      aria-hidden="true"
                    />
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-base font-medium tracking-[-0.015em] text-ink">{item.role}</h3>
                      <span className="font-mono text-xs font-medium text-ink-muted">
                        {formatMonthYear(item.start_date, locale, '')} &ndash;{' '}
                        {formatMonthYear(item.end_date, locale, t.experience.present)}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-medium text-brand-text">{item.organization}</p>
                    {item.description && (
                      <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink-muted">
                        {item.description}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  )
}
