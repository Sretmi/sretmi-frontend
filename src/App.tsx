export default function App() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-surface px-6 py-16 text-ink">
      <div className="w-full max-w-lg rounded-2xl border border-line bg-surface p-8 text-center shadow-xs sm:p-12">
        <p className="text-xs font-semibold tracking-[0.2em] text-ink-muted uppercase">
          sretmi.com
        </p>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
          Yakında Yayında
        </h1>
        <p className="mt-4 text-base leading-relaxed text-ink-muted">
          Yeni portföy sitem hazırlanıyor. Çok yakında projelerim, deneyimlerim
          ve iletişim bilgileriyle burada olacağım.
        </p>
        <div className="mx-auto my-6 h-px w-16 bg-line" aria-hidden="true" />
        <p className="text-sm text-ink-muted">
          Coming soon — personal portfolio is currently under construction.
        </p>
      </div>
    </main>
  )
}
