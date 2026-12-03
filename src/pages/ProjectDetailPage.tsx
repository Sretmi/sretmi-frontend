import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { SimpleMarkdown } from '../components/SimpleMarkdown'
import { useDocumentMeta, usePreferences } from '../context/preferences'
import { fetchProject, type Locale, type ProjectDetail } from '../lib/api'
import { getCopy } from '../lib/i18n'

export function ProjectDetailPage() {
  const { slug = '' } = useParams()
  const { locale } = usePreferences()
  const t = getCopy(locale)

  const [state, setState] = useState<{
    key: string
    project: ProjectDetail | null
    notFound: boolean
  } | null>(null)

  const requestKey = `${slug}:${locale}`
  const isLoading = !state || state.key !== requestKey
  const project = !isLoading ? state.project : null

  useDocumentMeta(
    project ? `${project.title} — SRETMI` : `${t.projects.title} — SRETMI`,
    project?.summary || t.projects.subtitle,
  )

  useEffect(() => {
    if (!slug) {
      return undefined
    }

    let active = true

    fetchProject(slug, locale as Locale)
      .then((res) => {
        if (active) {
          setState({ key: `${slug}:${locale}`, project: res.data, notFound: false })
        }
      })
      .catch(() => {
        if (active) {
          setState({ key: `${slug}:${locale}`, project: null, notFound: true })
        }
      })

    return () => {
      active = false
    }
  }, [slug, locale])

  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <Link
        to="/projects"
        className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-brand-text hover:underline"
      >
        <span aria-hidden="true">&larr;</span>
        <span>{t.projects.backToProjects}</span>
      </Link>

      {isLoading ? (
        <p className="mt-10 text-sm text-ink-muted">{t.common.loading}</p>
      ) : !project ? (
        <div className="mt-10 rounded-xl border border-line bg-surface-muted p-8">
          <p className="text-sm font-medium text-ink">{t.projects.notFound}</p>
        </div>
      ) : (
        <article className="mt-6">
          <header className="border-b border-line pb-8">
            <h1 className="text-3xl font-medium tracking-[-0.025em] text-ink sm:text-4xl">
              {project.title}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-ink-muted">{project.summary}</p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              {project.live_url && (
                <a
                  href={project.live_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-brand-hover"
                >
                  <span>{t.projects.liveDemo}</span>
                  <span aria-hidden="true">&nearr;</span>
                </a>
              )}
              {project.repo_url && (
                <a
                  href={project.repo_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-elevated px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-brand/50"
                >
                  <span>{t.projects.sourceCode}</span>
                  <span aria-hidden="true">&nearr;</span>
                </a>
              )}
            </div>

            {project.tech_stack.length > 0 && (
              <div className="mt-6">
                <p className="font-mono text-xs font-medium tracking-[0.12em] text-ink-muted uppercase">
                  {t.projects.techStack}
                </p>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {project.tech_stack.map((tech) => (
                    <li
                      key={tech}
                      className="rounded-md border border-line bg-surface-muted px-2.5 py-1 font-mono text-xs font-medium text-ink"
                    >
                      {tech}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </header>

          {project.cover_image_url && (
            <div className="mt-8 overflow-hidden rounded-xl border border-line bg-surface-muted">
              <img
                src={project.cover_image_url}
                alt={project.title}
                className="w-full object-cover"
              />
            </div>
          )}

          <div className="mt-10">
            <SimpleMarkdown content={project.content} />
          </div>
        </article>
      )}
    </div>
  )
}
