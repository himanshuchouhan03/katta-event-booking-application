import { useToast } from '../context/ToastContext.jsx'

/** Renders the active toast with an accessible status or alert role. */
export default function Toast() {
  const { toast, dismissToast } = useToast()
  if (!toast) return null

  const isError = toast.type === 'error'

  return (
    <div
      role={isError ? 'alert' : 'status'}
      aria-live={isError ? 'assertive' : 'polite'}
      className={`fixed bottom-4 right-4 z-[100] flex w-[calc(100%-2rem)] max-w-sm items-start gap-3 rounded-xl border p-4 shadow-2xl sm:bottom-6 sm:right-6 ${
        isError ? 'border-danger/40 bg-surface' : 'border-success/40 bg-surface'
      }`}
    >
      <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-sm font-bold ${
        isError ? 'bg-danger/15 text-danger' : 'bg-success/15 text-success'
      }`} aria-hidden="true">
        {isError ? '!' : '✓'}
      </span>
      <p className="flex-1 pt-1 text-sm leading-5 text-text">{toast.message}</p>
      <button
        type="button"
        onClick={dismissToast}
        aria-label="Dismiss notification"
        className="rounded px-1 text-lg leading-5 text-muted transition hover:text-text"
      >
        ×
      </button>
    </div>
  )
}
