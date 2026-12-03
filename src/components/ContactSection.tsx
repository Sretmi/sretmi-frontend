import { useEffect, useRef, useState, type FormEvent } from 'react'
import { usePreferences } from '../context/preferences'
import { submitContact, type SiteInfo } from '../lib/api'
import { getCopy } from '../lib/i18n'

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string
          theme?: 'light' | 'dark'
          callback?: (token: string) => void
          'expired-callback'?: () => void
        },
      ) => string
      reset: (widgetId?: string) => void
      remove: (widgetId: string) => void
    }
  }
}

const TURNSTILE_SITE_KEY = (import.meta.env.VITE_TURNSTILE_SITE_KEY || '').trim()

interface ContactSectionProps {
  site: SiteInfo | null
}

export function ContactSection({ site }: ContactSectionProps) {
  const { locale, theme } = usePreferences()
  const t = getCopy(locale)

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [turnstileToken, setTurnstileToken] = useState('')
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'rate_limited' | 'error'>('idle')

  const widgetContainerRef = useRef<HTMLDivElement | null>(null)
  const widgetIdRef = useRef<string | null>(null)

  useEffect(() => {
    if (!TURNSTILE_SITE_KEY) {
      return undefined
    }

    const mountWidget = () => {
      if (!window.turnstile || !widgetContainerRef.current) {
        return
      }
      if (widgetIdRef.current) {
        window.turnstile.remove(widgetIdRef.current)
        widgetIdRef.current = null
      }
      widgetIdRef.current = window.turnstile.render(widgetContainerRef.current, {
        sitekey: TURNSTILE_SITE_KEY,
        theme,
        callback: (token: string) => setTurnstileToken(token),
        'expired-callback': () => setTurnstileToken(''),
      })
    }

    const existingScript = document.querySelector<HTMLScriptElement>('script[data-turnstile="true"]')
    if (window.turnstile) {
      mountWidget()
    } else if (!existingScript) {
      const script = document.createElement('script')
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
      script.async = true
      script.defer = true
      script.dataset.turnstile = 'true'
      script.onload = mountWidget
      document.head.appendChild(script)
    } else {
      existingScript.addEventListener('load', mountWidget)
    }

    return () => {
      if (widgetIdRef.current && window.turnstile) {
        window.turnstile.remove(widgetIdRef.current)
        widgetIdRef.current = null
      }
    }
  }, [theme])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setStatus('submitting')

    try {
      await submitContact({
        name: name.trim(),
        email: email.trim(),
        message: message.trim(),
        turnstile_token: turnstileToken || undefined,
      })
      setStatus('success')
      setName('')
      setEmail('')
      setMessage('')
      setTurnstileToken('')
      if (widgetIdRef.current && window.turnstile) {
        window.turnstile.reset(widgetIdRef.current)
      }
    } catch (err) {
      const statusCode = (err as { status?: number })?.status
      if (statusCode === 429) {
        setStatus('rate_limited')
      } else {
        setStatus('error')
      }
      if (widgetIdRef.current && window.turnstile) {
        window.turnstile.reset(widgetIdRef.current)
      }
    }
  }

  return (
    <section id="contact" className="scroll-mt-20 border-t border-line bg-surface-muted py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="font-mono text-xs font-medium tracking-[0.14em] text-brand-text uppercase">
              {t.contact.eyebrow}
            </p>
            <h2 className="mt-2 text-2xl font-medium tracking-[-0.025em] text-ink sm:text-3xl">
              {t.contact.title}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-ink-muted">
              {t.contact.subtitle}
            </p>

            <dl className="mt-8 space-y-4 border-t border-line pt-6 text-sm">
              {site?.email && (
                <div>
                  <dt className="font-mono text-xs font-medium tracking-[0.12em] text-ink-muted uppercase">
                    {t.contact.directEmail}
                  </dt>
                  <dd className="mt-1 font-medium text-ink">
                    <a href={`mailto:${site.email}`} className="hover:text-brand-text">
                      {site.email}
                    </a>
                  </dd>
                </div>
              )}
              {site?.location && (
                <div>
                  <dt className="font-mono text-xs font-medium tracking-[0.12em] text-ink-muted uppercase">
                    {t.contact.location}
                  </dt>
                  <dd className="mt-1 font-medium text-ink">{site.location}</dd>
                </div>
              )}
            </dl>
          </div>

          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="card-surface rounded-xl p-6 sm:p-8"
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className="block text-xs font-semibold text-ink">
                    {t.contact.nameLabel}
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={120}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t.contact.namePlaceholder}
                    className="mt-1.5 block w-full rounded-lg border border-line bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 focus:border-brand focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="contact-email" className="block text-xs font-semibold text-ink">
                    {t.contact.emailLabel}
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    maxLength={190}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t.contact.emailPlaceholder}
                    className="mt-1.5 block w-full rounded-lg border border-line bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 focus:border-brand focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-5">
                <label htmlFor="contact-message" className="block text-xs font-semibold text-ink">
                  {t.contact.messageLabel}
                </label>
                <textarea
                  id="contact-message"
                  required
                  minLength={10}
                  maxLength={3000}
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={t.contact.messagePlaceholder}
                  className="mt-1.5 block w-full rounded-lg border border-line bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 focus:border-brand focus:outline-none"
                />
              </div>

              {TURNSTILE_SITE_KEY && (
                <div className="mt-5">
                  <div ref={widgetContainerRef} />
                </div>
              )}

              {status === 'success' && (
                <p role="status" className="mt-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                  {t.contact.success}
                </p>
              )}

              {status === 'rate_limited' && (
                <p role="alert" className="mt-4 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs font-medium text-amber-700 dark:text-amber-300">
                  {t.contact.rateLimited}
                </p>
              )}

              {status === 'error' && (
                <p role="alert" className="mt-4 rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs font-medium text-rose-700 dark:text-rose-300">
                  {t.contact.error}
                </p>
              )}

              <div className="mt-6">
                <button
                  type="submit"
                  disabled={status === 'submitting' || (Boolean(TURNSTILE_SITE_KEY) && !turnstileToken)}
                  className="inline-flex items-center justify-center rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {status === 'submitting' ? t.contact.submitting : t.contact.submit}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  )
}
