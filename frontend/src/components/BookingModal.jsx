import { useEffect, useState } from 'react'
import { getApiErrorMessage } from '../api/normalizers.js'
import { useBookings } from '../context/BookingContext.jsx'
import { useToast } from '../context/ToastContext.jsx'

const dateFormatter = new Intl.DateTimeFormat('en-IN', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
})

const currencyFormatter = new Intl.NumberFormat('en-IN')

/** Confirms an event booking with ticket selection and live price calculation. */
export default function BookingModal({ event, onClose, onBooked }) {
  const { addBooking, getAvailableSeats } = useBookings()
  const { showToast } = useToast()
  const [tickets, setTickets] = useState(1)
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const availableSeats = getAvailableSeats(event)
  const eventStarted = new Date(event.startsAt).getTime() <= Date.now()
  const unitPrice = event.priceMin
  const totalPrice = unitPrice * tickets

  useEffect(() => {
    setTickets((current) => Math.min(current, Math.max(1, availableSeats)))
  }, [availableSeats, event.id])

  const handleConfirm = async () => {
    setErrorMessage('')
    setSubmitting(true)
    try {
      await addBooking(event, tickets)
      showToast('Your booking is confirmed.', 'success')
      onBooked?.()
      onClose()
    } catch (error) {
      const message = getApiErrorMessage(error, 'Booking could not be completed.')
      setErrorMessage(message)
      showToast(message, 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const unavailableMessage = eventStarted
    ? 'This event has already started.'
    : availableSeats < 1
      ? 'No seats are currently available.'
      : ''

  return (
    <div
      className="fixed inset-0 z-[80] grid place-items-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm"
      role="presentation"
      onMouseDown={(clickEvent) => {
        if (clickEvent.target === clickEvent.currentTarget) onClose()
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-modal-title"
        className="surface-card w-full max-w-lg p-5 shadow-2xl sm:p-7"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.18em] text-primary">Your next moment</p>
            <h2 id="booking-modal-title" className="mt-2 text-2xl font-bold text-text">Confirm your booking</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking dialog"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-border text-lg text-muted transition hover:text-text"
          >
            ×
          </button>
        </div>

        <div className="mt-6 rounded-xl border border-border bg-bg/70 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-primary">{event.category}</p>
          <h3 className="mt-1 text-lg font-bold text-text">{event.name}</h3>
          <p className="mt-1 text-sm text-muted">{event.venue}</p>
          <p className="mt-2 text-sm text-muted">{dateFormatter.format(new Date(event.startsAt))}</p>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-text">Tickets</p>
            <p className="mt-1 text-xs text-muted">{availableSeats} seats available</p>
          </div>
          <div className="flex items-center gap-3 rounded-xl border border-border bg-bg p-1.5">
            <button
              type="button"
              aria-label="Remove one ticket"
              disabled={tickets <= 1}
              onClick={() => setTickets((count) => Math.max(1, count - 1))}
              className="grid h-9 w-9 place-items-center rounded-lg text-lg font-semibold text-text transition hover:bg-white/5 disabled:cursor-not-allowed disabled:text-muted/40"
            >
              −
            </button>
            <output className="min-w-6 text-center font-bold text-text" aria-label="Ticket quantity">{tickets}</output>
            <button
              type="button"
              aria-label="Add one ticket"
              disabled={tickets >= availableSeats}
              onClick={() => setTickets((count) => Math.min(availableSeats, count + 1))}
              className="grid h-9 w-9 place-items-center rounded-lg text-lg font-semibold text-text transition hover:bg-white/5 disabled:cursor-not-allowed disabled:text-muted/40"
            >
              +
            </button>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
          <div>
            <p className="text-xs text-muted">₹{currencyFormatter.format(unitPrice)} per ticket</p>
            <p className="mt-1 text-sm font-semibold text-text">Total</p>
          </div>
          <p className="text-xl font-extrabold text-accent">₹{currencyFormatter.format(totalPrice)}</p>
        </div>

        <div className="mt-4 min-h-6" aria-live="polite">
          {(errorMessage || unavailableMessage) && (
            <p role="alert" className="text-sm font-medium text-danger">
              {errorMessage || unavailableMessage}
            </p>
          )}
        </div>

        <div className="mt-4 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-border px-5 py-3 text-sm font-semibold text-muted transition hover:text-text"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={submitting || Boolean(unavailableMessage)}
            className="rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? 'Confirming...' : 'Confirm'}
          </button>
        </div>
      </section>
    </div>
  )
}
