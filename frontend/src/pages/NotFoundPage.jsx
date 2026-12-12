import { Link } from 'react-router-dom'

/** Friendly fallback for URLs that do not match an application route. */
export default function NotFoundPage() {
  return (
    <main className="page-shell grid place-items-center px-5 py-16 text-center">
      <div>
        <p className="text-sm font-bold tracking-[.25em] text-primary">404 · OUT OF BOUNDS</p>
        <h1 className="mt-4 text-6xl font-extrabold tracking-tight text-text sm:text-8xl">Whoops.</h1>
        <p className="mx-auto mt-5 max-w-md text-muted">Looks like this page missed the court. Let’s get you back in the game.</p>
        <Link to="/" className="mt-8 inline-flex rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white transition hover:bg-primary/90">Back to home <span className="ml-2" aria-hidden="true">→</span></Link>
      </div>
    </main>
  )
}
