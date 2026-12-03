import { useEffect, useState } from 'react'
import { ProjectCardItem } from '../components/ProjectCardItem'
import { useDocumentMeta, usePreferences } from '../context/preferences'
import { fetchProjects, type Locale, type ProjectCard } from '../lib/api'
import { getCopy } from '../lib/i18n'

export function ProjectsPage() {
  const { locale } = usePreferences()
  const t = getCopy(locale)

  const [state, setState] = useState<{
    locale: Locale
    projects: ProjectCard[]
    error: boolean
  } | null>(null)

  useDocumentMeta(`${t.projects.title} — SRETMI`, t.projects.subtitle)

  useEffect(() => {
    let active = true

    fetchProjects(locale)
      .then((res) => {
        if (active) {
          setState({ locale, projects: res.data, error: false })
        }
      })
      .catch(() => {
        if (active) {
          setState({ locale, projects: [], error: true })
        }
      })

    return () => {
      active = false
    }
  }, [locale])

  const isLoading = !state || state.locale !== locale

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <div className="border-b border-line pb-8">
        <p className="font-mono text-xs font-medium tracking-[0.14em] text-brand-text uppercase">
          {t.projects.eyebrow}
        </p>
        <h1 className="mt-2 text-3xl font-medium tracking-[-0.025em] text-ink sm:text-4xl">
          {t.projects.title}
        </h1>
        <p className="mt-2 text-sm text-ink-muted">{t.projects.subtitle}</p>
      </div>

      {isLoading ? (
        <p className="mt-12 text-sm text-ink-muted">{t.common.loading}</p>
      ) : state.error ? (
        <p className="mt-12 text-sm text-rose-600 dark:text-rose-400">{t.common.loadError}</p>
      ) : state.projects.length === 0 ? (
        <div className="mt-12 rounded-xl border border-dashed border-line bg-surface-muted p-8 text-sm text-ink-muted">
          {t.featured.empty}
        </div>
      ) : (
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {state.projects.map((project) => (
            <ProjectCardItem key={project.slug} project={project} />
          ))}
        </div>
      )}
    </div>
  )
}
