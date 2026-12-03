import { Link } from 'react-router'
import { usePreferences } from '../context/preferences'
import type { ProjectCard } from '../lib/api'
import { getCopy } from '../lib/i18n'

interface ProjectCardItemProps {
  project: ProjectCard
}

export function ProjectCardItem({ project }: ProjectCardItemProps) {
  const { locale } = usePreferences()
  const t = getCopy(locale)

  return (
    <article className="card-surface group flex flex-col justify-between rounded-xl transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/50">
      <div>
        {project.cover_image_url ? (
          <div className="aspect-16/9 overflow-hidden rounded-t-xl border-b border-line bg-surface-muted">
            <img
              src={project.cover_image_url}
              alt={project.title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            />
          </div>
        ) : (
          <div className="flex h-2.5 rounded-t-xl bg-brand/90" aria-hidden="true" />
        )}

        <div className="p-6">
          <h3 className="text-lg font-medium tracking-[-0.015em] text-ink group-hover:text-brand-text">
            <Link to={`/projects/${project.slug}`} className="focus:outline-none">
              {project.title}
            </Link>
          </h3>

          <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-ink-muted">
            {project.summary}
          </p>

          {project.tech_stack.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Technologies">
              {project.tech_stack.slice(0, 6).map((tech) => (
                <li
                  key={tech}
                  className="rounded-md border border-line bg-surface-muted px-2 py-0.5 font-mono text-xs font-medium text-ink-muted"
                >
                  {tech}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-line px-6 py-3.5 font-mono text-xs font-medium">
        <Link
          to={`/projects/${project.slug}`}
          className="inline-flex items-center gap-1.5 text-brand-text transition-colors hover:underline"
        >
          <span>{t.featured.readMore}</span>
          <span aria-hidden="true">&rarr;</span>
        </Link>

        <div className="flex items-center gap-3 text-ink-muted">
          {project.live_url && (
            <a
              href={project.live_url}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-ink"
            >
              Live
            </a>
          )}
          {project.repo_url && (
            <a
              href={project.repo_url}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-ink"
            >
              GitHub
            </a>
          )}
        </div>
      </div>
    </article>
  )
}
