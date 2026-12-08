export type Locale = 'en' | 'tr'

export interface SiteInfo {
  full_name: string
  headline: string
  hero_subtitle: string
  about_bio: string
  skills: string[]
  seo_title: string
  seo_description: string
  email: string
  location: string | null
  github_url: string | null
  linkedin_url: string | null
  cv_url: string | null
  cv_updated_at: string | null
  og_image_url: string | null
}

export interface ExperienceItem {
  id: number
  type: 'work' | 'education'
  organization: string
  location: string | null
  role: string
  description: string
  start_date: string | null
  end_date: string | null
}

export interface ProjectCard {
  slug: string
  title: string
  summary: string
  tech_stack: string[]
  cover_image_url: string | null
  live_url: string | null
  repo_url: string | null
  is_featured: boolean
}

export interface ProjectDetail extends ProjectCard {
  content: string
}

export interface CertificateItem {
  id: number
  slug: string
  title: string
  issuer: string
  issue_date: string | null
  credential_id: string | null
  credential_url: string | null
  image_url: string | null
  is_featured: boolean
}

export interface SiteResponse {
  locale: Locale
  site: SiteInfo
  experiences: ExperienceItem[]
  featured_projects: ProjectCard[]
  certificates?: CertificateItem[]
}

export interface ProjectsResponse {
  locale: Locale
  data: ProjectCard[]
}

export interface ProjectDetailResponse {
  locale: Locale
  data: ProjectDetail
}

export interface ContactPayload {
  name: string
  email: string
  message: string
  turnstile_token?: string
}

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000').replace(/\/+$/, '')

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      Accept: 'application/json',
      ...(init?.headers || {}),
    },
  })

  if (!response.ok) {
    let message = `Request failed (${response.status})`
    try {
      const errBody = (await response.json()) as { message?: string }
      if (errBody.message) {
        message = errBody.message
      }
    } catch {
      // Ignore non-JSON error payloads
    }
    const error = new Error(message) as Error & { status?: number }
    error.status = response.status
    throw error
  }

  return (await response.json()) as T
}

export function fetchSite(locale: Locale): Promise<SiteResponse> {
  return requestJson<SiteResponse>(`/api/site?lang=${locale}`)
}

export function fetchProjects(locale: Locale): Promise<ProjectsResponse> {
  return requestJson<ProjectsResponse>(`/api/projects?lang=${locale}`)
}

export function fetchProject(slug: string, locale: Locale): Promise<ProjectDetailResponse> {
  return requestJson<ProjectDetailResponse>(`/api/projects/${encodeURIComponent(slug)}?lang=${locale}`)
}

export function submitContact(payload: ContactPayload): Promise<{ status: string; message: string }> {
  return requestJson<{ status: string; message: string }>('/api/contact', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })
}

export function trackEvent(
  eventType: 'page_view' | 'cv_view' | 'cv_download',
  path: string,
  locale: Locale,
): void {
  try {
    void fetch(`${API_BASE_URL}/api/events`, {
      method: 'POST',
      keepalive: true,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        event_type: eventType,
        path,
        locale,
        referrer: document.referrer || undefined,
      }),
    }).catch(() => {
      // Analytics is strictly non-blocking
    })
  } catch {
    // Ignore network errors
  }
}
