import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../context/ToastContext.jsx'

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Mock sign-in form with inline validation and password visibility controls. */
export default function LoginPage() {
  const { token, login } = useAuth()
  const { showToast } = useToast()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()

  if (token) return <Navigate to="/" replace />

  const handleSubmit = async (event) => {
    event.preventDefault()
    const nextErrors = {}
    const normalizedEmail = email.trim()

    if (!emailPattern.test(normalizedEmail)) nextErrors.email = 'Enter a valid email address.'
    if (password.length < 6) nextErrors.password = 'Password must be at least 6 characters.'

    setErrors(nextErrors)
    setFormError('')
    if (Object.keys(nextErrors).length > 0) return

    setSubmitting(true)
    await new Promise((resolve) => window.setTimeout(resolve, 350))
    try {
      login({ email: normalizedEmail, name: normalizedEmail.split('@')[0] })
      showToast('Welcome back to Kata.', 'success')
      navigate(location.state?.from?.pathname || '/', { replace: true })
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Login could not be completed.'
      setFormError(message)
      showToast(message, 'error')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="page-shell relative isolate grid place-items-center overflow-hidden px-5 py-10 sm:py-14">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,rgba(248,68,100,.16),transparent_55%)]" />
      <div className="pointer-events-none absolute -left-20 top-1/3 -z-10 h-64 w-64 rounded-full bg-primary/10 blur-3xl" />
      <section className="surface-card w-full max-w-md p-6 shadow-2xl sm:p-8">
        <div className="mb-7">
          <p className="text-xs font-bold uppercase tracking-[.2em] text-primary">Welcome back</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-text">Log in to Kata</h1>
          <p className="mt-2 text-sm text-muted">Your next game is waiting.</p>
        </div>

        <form className="space-y-4" noValidate onSubmit={handleSubmit}>
          <label className="block text-sm font-medium text-text">
            Email
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(inputEvent) => {
                setEmail(inputEvent.target.value)
                setErrors((current) => ({ ...current, email: '' }))
              }}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'login-email-error' : undefined}
              placeholder="you@example.com"
              className={`mt-2 w-full rounded-xl border bg-bg px-4 py-3 text-sm text-text outline-none transition placeholder:text-muted/60 focus:border-primary ${
                errors.email ? 'border-danger' : 'border-border'
              }`}
            />
            {errors.email && <span id="login-email-error" role="alert" className="mt-1.5 block text-xs text-danger">{errors.email}</span>}
          </label>

          <label className="block text-sm font-medium text-text">
            Password
            <span className="relative mt-2 block">
              <input
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(inputEvent) => {
                  setPassword(inputEvent.target.value)
                  setErrors((current) => ({ ...current, password: '' }))
                }}
                aria-invalid={Boolean(errors.password)}
                aria-describedby={errors.password ? 'login-password-error' : undefined}
                placeholder="At least 6 characters"
                className={`w-full rounded-xl border bg-bg px-4 py-3 pr-16 text-sm text-text outline-none transition placeholder:text-muted/60 focus:border-primary ${
                  errors.password ? 'border-danger' : 'border-border'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-muted hover:text-text"
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </span>
            {errors.password && <span id="login-password-error" role="alert" className="mt-1.5 block text-xs text-danger">{errors.password}</span>}
          </label>

          {formError && <p role="alert" className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger">{formError}</p>}

          <button
            type="submit"
            disabled={submitting}
            aria-busy={submitting}
            className="w-full rounded-xl bg-primary px-4 py-3 text-sm font-bold text-white transition hover:bg-primary/90 disabled:cursor-wait disabled:opacity-70"
          >
            {submitting ? 'Signing in...' : 'Log in'}
            {!submitting && <span className="ml-2" aria-hidden="true">→</span>}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-muted">
          New to Kata? <Link to="/register" className="font-semibold text-primary hover:text-primary/80">Create an account</Link>
        </p>
        <p className="mt-4 rounded-lg border border-border bg-bg/60 px-3 py-2 text-center text-xs text-muted">
          Demo admin: <span className="text-text">admin@kata.dev</span> · any password (6+ characters)
        </p>
      </section>
    </main>
  )
}
