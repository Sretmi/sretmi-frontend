import { Link } from 'react-router'
import { ContactSection } from '../components/ContactSection'
import { ProjectCardItem } from '../components/ProjectCardItem'
import { useDocumentMeta, usePreferences } from '../context/preferences'
import { trackEvent, type SiteResponse } from '../lib/api'
import { getCopy } from '../lib/i18n'

interface HomePageProps {
  data: SiteResponse | null
  loading: boolean
}

const SKILL_CATEGORY_LABELS_TR: Record<string, string> = {
  backend: 'Backend',
  databases: 'Veritabanı',
  database: 'Veritabanı',
  languages: 'Diller',
  frontend: 'Frontend',
  performance: 'Performans',
  'cloud & devops': 'Bulut & DevOps',
  tools: 'Araçlar',
}

function splitSkillItems(value: string): string[] {
  const items: string[] = []
  let current = ''
  let depth = 0

  for (const ch of value) {
    if (ch === '(') {
      depth += 1
      current += ch
    } else if (ch === ')') {
      depth = Math.max(0, depth - 1)
      current += ch
    } else if (ch === ',' && depth === 0) {
      const trimmed = current.trim()
      if (trimmed) items.push(trimmed)
      current = ''
    } else {
      current += ch
    }
  }

  const trimmed = current.trim()
  if (trimmed) items.push(trimmed)
  return items
}

function parseSkillEntry(
  entry: string,
  locale: 'en' | 'tr',
): { label: string | null; items: string[] } {
  const separatorIndex = entry.indexOf(':')
  if (separatorIndex === -1) {
    return { label: null, items: [entry.trim()] }
  }

  const rawLabel = entry.slice(0, separatorIndex).trim()
  const normalizedKey = rawLabel.toLowerCase()
  const value = entry.slice(separatorIndex + 1).trim()
  const localizedLabel =
    locale === 'tr' ? (SKILL_CATEGORY_LABELS_TR[normalizedKey] ?? rawLabel) : rawLabel

  return {
    label: localizedLabel,
    items: splitSkillItems(value),
  }
}

export function HomePage({ data, loading }: HomePageProps) {
  const { locale } = usePreferences()
  const t = getCopy(locale)
  const site = data?.site ?? null
  const featured = data?.featured_projects ?? []

  useDocumentMeta(
    site?.seo_title || 'SRETMI — Software Engineer',
    site?.seo_description || 'Software engineering portfolio and cloud architecture.',
  )

  return (
    <div>
      {/* Hero Section */}
      <section className="hero-backdrop border-b border-line py-20 sm:py-28">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-brand/20 bg-brand-subtle px-3.5 py-1 font-mono text-[11px] font-medium tracking-wide text-brand-text shadow-2xs dark:border-line dark:bg-surface-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-brand" aria-hidden="true" />
              <span>{t.hero.badge}</span>
            </p>

            <h1 className="mt-6 text-4xl leading-[1.08] font-medium tracking-[-0.025em] text-ink sm:text-5xl lg:text-[3.5rem]">
              {site?.full_name || 'Güven AKINCI (Sretmi)'}
            </h1>

            <p className="mt-3 text-lg font-medium tracking-[-0.015em] text-brand-text sm:text-xl">
              {site?.headline || 'Software Engineer'}
            </p>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-ink-muted sm:text-lg">
              {site?.hero_subtitle ||
                (loading
                  ? t.common.loading
                  : 'Building reliable, minimalist web systems and cloud infrastructure.')}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              {site?.cv_url ? (
                <a
                  href={site.cv_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent('cv_download', '/', locale)}
                  className="inline-flex items-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-hover"
                >
                  <span>{t.hero.downloadCv}</span>
                  <span aria-hidden="true">&nearr;</span>
                </a>
              ) : (
                <Link
                  to="/experience"
                  className="inline-flex items-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-hover"
                >
                  <span>{t.hero.downloadCv}</span>
                  <span aria-hidden="true">&rarr;</span>
                </Link>
              )}

              <Link
                to="/projects"
                className="card-surface inline-flex items-center rounded-lg px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-brand/50"
              >
                {t.hero.viewProjects}
              </Link>

              <Link
                to="/#contact"
                className="inline-flex items-center rounded-lg px-4 py-2.5 text-sm font-semibold text-ink-muted transition-colors hover:text-ink"
              >
                {t.hero.contactMe}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* About & Core Stack Section */}
      <section id="about" className="scroll-mt-20 border-b border-line bg-surface-muted py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-start gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="font-mono text-xs font-medium tracking-[0.14em] text-brand-text uppercase">
                {t.about.eyebrow}
              </p>
              <h2 className="mt-2 text-2xl font-medium tracking-[-0.025em] text-ink sm:text-3xl">
                {t.about.title}
              </h2>
              <p className="mt-5 whitespace-pre-line text-base leading-relaxed text-ink-muted">
                {site?.about_bio || ''}
              </p>
            </div>

            <div className="lg:col-span-6">
              <div className="card-surface rounded-xl p-6 sm:p-7">
                <h3 className="font-mono text-xs font-medium tracking-[0.12em] text-brand-text uppercase">
                  {t.about.skillsLabel}
                </h3>

                {(() => {
                  const parsedSkills = (site?.skills ?? []).map((skill) => ({
                    raw: skill,
                    ...parseSkillEntry(skill, locale),
                  }))
                  const hasCategories = parsedSkills.some((item) => item.label !== null)

                  if (!hasCategories) {
                    return (
                      <ul className="mt-4 flex flex-wrap gap-2">
                        {parsedSkills.map(({ raw, items }) => (
                          <li
                            key={raw}
                            className="rounded-md border border-line bg-surface px-2.5 py-1 font-mono text-xs font-medium text-ink dark:bg-surface-muted"
                          >
                            {items[0]}
                          </li>
                        ))}
                      </ul>
                    )
                  }

                  return (
                    <div className="mt-4 space-y-3">
                      {parsedSkills.map(({ raw, label, items }) => (
                        <div
                          key={raw}
                          className="rounded-lg border border-line bg-surface px-3.5 py-3 dark:bg-surface-muted/60"
                        >
                          {label ? (
                            <p className="inline-flex items-center gap-2 font-mono text-[11px] font-medium tracking-[0.1em] text-brand-text uppercase">
                              <span className="h-1.5 w-1.5 rounded-full bg-brand" aria-hidden="true" />
                              <span>{label}</span>
                            </p>
                          ) : null}
                          <ul className="mt-2.5 flex flex-wrap gap-1.5">
                            {items.map((tech) => (
                              <li
                                key={tech}
                                className="rounded-md border border-line bg-surface-muted/60 px-2.5 py-0.5 font-mono text-xs font-medium text-ink transition-colors hover:border-brand/40 dark:bg-surface"
                              >
                                {tech}
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  )
                })()}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Projects Section */}
      <section className="bg-surface py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs font-medium tracking-[0.14em] text-brand-text uppercase">
                {t.featured.eyebrow}
              </p>
              <h2 className="mt-2 text-2xl font-medium tracking-[-0.025em] text-ink sm:text-3xl">
                {t.featured.title}
              </h2>
            </div>

            <Link
              to="/projects"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-text hover:underline"
            >
              <span>{t.featured.viewAll}</span>
              <span aria-hidden="true">&rarr;</span>
            </Link>
          </div>

          {featured.length > 0 ? (
            <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {featured.map((project) => (
                <ProjectCardItem key={project.slug} project={project} />
              ))}
            </div>
          ) : (
            <div className="mt-10 rounded-xl border border-dashed border-line bg-surface-muted p-8 text-sm text-ink-muted">
              {t.featured.empty}
            </div>
          )}
        </div>
      </section>

      {/* Contact Section */}
      <ContactSection site={site} />
    </div>
  )
}
