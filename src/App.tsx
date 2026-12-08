import { useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { Layout } from './components/Layout'
import { PreferencesProvider } from './context/PreferencesContext'
import { usePreferences } from './context/preferences'
import { fetchSite, type Locale, type SiteResponse } from './lib/api'
import { CertificatesPage } from './pages/CertificatesPage'
import { ExperiencePage } from './pages/ExperiencePage'
import { HomePage } from './pages/HomePage'
import { NotFoundPage } from './pages/NotFoundPage'
import { ProjectDetailPage } from './pages/ProjectDetailPage'
import { ProjectsPage } from './pages/ProjectsPage'

function PortfolioRoutes() {
  const { locale } = usePreferences()
  const [siteState, setSiteState] = useState<{
    locale: Locale
    data: SiteResponse | null
  } | null>(null)

  useEffect(() => {
    let active = true

    fetchSite(locale)
      .then((res) => {
        if (active) {
          setSiteState({ locale, data: res })
        }
      })
      .catch(() => {
        if (active) {
          setSiteState({ locale, data: null })
        }
      })

    return () => {
      active = false
    }
  }, [locale])

  const loading = !siteState || siteState.locale !== locale
  const data = siteState?.data ?? null

  return (
    <Routes>
      <Route element={<Layout site={data?.site ?? null} />}>
        <Route index element={<HomePage data={data} loading={loading} />} />
        <Route path="about" element={<Navigate to="/#about" replace />} />
        <Route path="contact" element={<Navigate to="/#contact" replace />} />
        <Route path="experience" element={<ExperiencePage data={data} loading={loading} />} />
        <Route path="projects" element={<ProjectsPage />} />
        <Route path="projects/:slug" element={<ProjectDetailPage />} />
        <Route path="certificates" element={<CertificatesPage data={data} loading={loading} />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

export default function App() {
  return (
    <PreferencesProvider>
      <BrowserRouter>
        <PortfolioRoutes />
      </BrowserRouter>
    </PreferencesProvider>
  )
}
