import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { getApiErrorMessage } from '../api/normalizers.js'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../context/ToastContext.jsx'

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Registers a user through the backend with inline validation. */
export default function RegisterPage() {
  const { token, register } = useAuth()
  const { showToast } = useToast()
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()

  if (token) return <Navigate to="/" replace />

  const handleSubmit = async (event) => {
    event.preventDefault()
    const nextErrors = {}
    const normalizedUsername = username.trim()
    const normalizedEmail = email.trim()

    if (normalizedUsername.length < 2) nextErrors.username = 'Enter a username with at least 2 characters.'
    if (!emailPattern.test(normalizedEmail)) nextErrors.email = 'Enter a valid email address.'
    if (password.length < 8) nextErrors.password = 'Password must be at least 8 characters.'

    setErrors(nextErrors)
    setFormError('')
    if (Object.keys(nextErrors).length > 0) return

    setSubmitting(true)
    try {
      await register({ username: normalizedUsername, email: normalizedEmail, password })
      showToast('Your Kata account is ready.', 'success')
      navigate('/', { replace: true })
    } catch (error) {
      const message = getApiErrorMessage(error, 'Registration could not be completed.')
      setFormError(message)
      showToast(message, 'error')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="page-shell relative isolate grid place-items-center overflow-hidden px-5 py-10 sm:py-14">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,rgba(248,68,100,.16),transparent_55%)]" />
      <div className="pointer-events-none absolute -right-20 top-1/3 -z-10 h-64 w-64 rounded-full bg-primary/10 blur-3xl" />
      <section className="surface-card w-full max-w-md p-6 shadow-2xl sm:p-8">
        <div className="mb-7">
          <p className="text-xs font-bold uppercase tracking-[.2em] text-primary">Join the game</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-text">Create your account</h1>
          <p className="mt-2 text-sm text-muted">A few details and you’re in.</p>
        </div>

        <form className="space-y-4" noValidate onSubmit={handleSubmit}>
          <label className="block text-sm font-medium text-text">
            Username
            <input
              autoComplete="username"
              value={username}
              onChange={(inputEvent) => {
                setUsername(inputEvent.target.value)
                setErrors((current) => ({ ...current, username: '' }))
              }}
              aria-invalid={Boolean(errors.username)}
              aria-describedby={errors.username ? 'register-username-error' : undefined}
              placeholder="alexmorgan"
              className={`mt-2 w-full rounded-xl border bg-bg px-4 py-3 text-sm text-text outline-none transition placeholder:text-muted/60 focus:border-primary ${
                errors.username ? 'border-danger' : 'border-border'
              }`}
            />
            {errors.username && <span id="register-username-error" role="alert" className="mt-1.5 block text-xs text-danger">{errors.username}</span>}
          </label>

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
              aria-describedby={errors.email ? 'register-email-error' : undefined}
              placeholder="you@example.com"
              className={`mt-2 w-full rounded-xl border bg-bg px-4 py-3 text-sm text-text outline-none transition placeholder:text-muted/60 focus:border-primary ${
                errors.email ? 'border-danger' : 'border-border'
              }`}
            />
            {errors.email && <span id="register-email-error" role="alert" className="mt-1.5 block text-xs text-danger">{errors.email}</span>}
          </label>

          <label className="block text-sm font-medium text-text">
            Password
            <span className="relative mt-2 block">
              <input
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={password}
                onChange={(inputEvent) => {
                  setPassword(inputEvent.target.value)
                  setErrors((current) => ({ ...current, password: '' }))
                }}
                aria-invalid={Boolean(errors.password)}
                aria-describedby={errors.password ? 'register-password-error' : undefined}
                placeholder="At least 8 characters"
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
            {errors.password && <span id="register-password-error" role="alert" className="mt-1.5 block text-xs text-danger">{errors.password}</span>}
          </label>

          {formError && <p role="alert" className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger">{formError}</p>}

          <button
            type="submit"
            disabled={submitting}
            aria-busy={submitting}
            className="w-full rounded-xl bg-primary px-4 py-3 text-sm font-bold text-white transition hover:bg-primary/90 disabled:cursor-wait disabled:opacity-70"
          >
            {submitting ? 'Creating account...' : 'Create account'}
            {!submitting && <span className="ml-2" aria-hidden="true">→</span>}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-muted">
          Already have an account? <Link to="/login" className="font-semibold text-primary hover:text-primary/80">Log in</Link>
        </p>
      </section>
    </main>
  )
}
