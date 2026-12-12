/** Minimal admin landing page placeholder for the future management API. */
export default function AdminPage() {
  return (
    <main className="page-shell mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16">
      <p className="text-xs font-bold uppercase tracking-[.2em] text-accent">Kata management</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-text sm:text-4xl">Admin dashboard</h1>
      <p className="mt-3 text-muted">A quiet place to manage the busy bits.</p>
      <section className="surface-card mt-8 p-6 sm:p-8">
        <div className="flex items-start gap-4">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-accent/10 text-xl text-accent" aria-hidden="true">✦</span>
          <div><h2 className="font-bold text-text">You’re all set</h2><p className="mt-1 max-w-xl text-sm leading-6 text-muted">Admin tools and live booking data will appear here when the backend is connected.</p></div>
        </div>
      </section>
    </main>
  )
}
