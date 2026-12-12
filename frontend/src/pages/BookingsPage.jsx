import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getApiErrorMessage } from '../api/normalizers.js'
import { useBookings } from '../context/BookingContext.jsx'
import { useToast } from '../context/ToastContext.jsx'

const eventDateFormatter = new Intl.DateTimeFormat('en-IN', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
})

const bookedAtFormatter = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
})

const currencyFormatter = new Intl.NumberFormat('en-IN')

/** Lists the current user's bookings and supports cancellation before an event starts. */
export default function BookingsPage() {
  const { loadBookings, cancelBooking } = useBookings()
  const { showToast } = useToast()
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [pageError, setPageError] = useState('')

  const refreshBookings = useCallback(async () => {
    setLoading(true)
    setPageError('')
    try {
      setBookings(await loadBookings())
    } catch (error) {
      const message = getApiErrorMessage(error, 'Bookings could not be loaded.')
      setPageError(message)
      showToast(message, 'error')
    } finally {
      setLoading(false)
    }
  }, [loadBookings, showToast])

  useEffect(() => {
    refreshBookings()
  }, [refreshBookings])

  const userBookings = [...bookings].sort(
    (first, second) => new Date(second.bookedAt) - new Date(first.bookedAt),
  )

  const handleCancel = async (booking) => {
    if (!window.confirm(`Cancel your booking for ${booking.eventName}?`)) return

    try {
      await cancelBooking(booking.id)
      showToast('Booking cancelled.', 'success')
      await refreshBookings()
    } catch (error) {
      showToast(getApiErrorMessage(error, 'Booking could not be cancelled.'), 'error')
    }
  }

  return (
    <main className="page-shell mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
      <p className="text-xs font-bold uppercase tracking-[.2em] text-primary">Your account</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-text sm:text-4xl">My Bookings</h1>
      <p className="mt-3 text-muted">Your event plans, all in one place.</p>

      {loading ? (
        <section className="surface-card mt-8 p-6 text-sm text-muted" role="status">Loading your bookings...</section>
      ) : pageError ? (
        <section className="surface-card mt-8 p-6" role="alert">
          <p className="text-sm text-danger">{pageError}</p>
          <button type="button" onClick={refreshBookings} className="mt-4 rounded-lg border border-border px-4 py-2 text-sm font-semibold text-text hover:border-primary">
            Try again
          </button>
        </section>
      ) : userBookings.length === 0 ? (
        <section className="surface-card mt-8 grid min-h-72 place-items-center p-6 text-center sm:p-8">
          <div className="max-w-sm">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-2xl text-primary" aria-hidden="true">◷</span>
            <h2 className="mt-4 text-lg font-bold text-text">No bookings yet</h2>
            <p className="mt-2 text-sm leading-6 text-muted">Find an event you love and your booking details will show up here.</p>
            <Link to="/" className="mt-5 inline-flex rounded-lg bg-primary px-4 py-2.5 text-sm font-bold text-white transition hover:bg-primary/90">
              Browse Events
            </Link>
          </div>
        </section>
      ) : (
        <section className="mt-8 space-y-4" aria-label="Your event bookings">
          {userBookings.map((booking) => {
            const canCancel = booking.status === 'Confirmed'
              && new Date(booking.startsAt).getTime() > Date.now()

            return (
              <article key={booking.id} className="surface-card p-5 sm:p-6">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-3">
                      <h2 className="text-xl font-bold text-text">{booking.eventName}</h2>
                      <span className={`rounded-full px-3 py-1 text-xs font-bold ${
                        booking.status === 'Confirmed'
                          ? 'bg-success/15 text-success'
                          : 'bg-white/10 text-muted'
                      }`}>
                        {booking.status}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-muted">{booking.venue}</p>
                    <p className="mt-1 text-sm text-muted">{eventDateFormatter.format(new Date(booking.startsAt))}</p>
                  </div>

                  {canCancel && (
                    <button
                      type="button"
                      onClick={() => handleCancel(booking)}
                      className="w-full shrink-0 rounded-lg border border-danger/40 px-4 py-2.5 text-sm font-semibold text-danger transition hover:bg-danger/10 sm:w-auto"
                    >
                      Cancel
                    </button>
                  )}
                </div>

                <div className="mt-5 grid grid-cols-2 gap-4 border-t border-border pt-4 sm:grid-cols-4">
                  <div>
                    <p className="text-xs text-muted">Tickets</p>
                    <p className="mt-1 text-sm font-semibold text-text">{booking.tickets} {booking.tickets === 1 ? 'ticket' : 'tickets'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted">Total price</p>
                    <p className="mt-1 text-sm font-bold text-accent">₹{currencyFormatter.format(booking.totalPrice)}</p>
                  </div>
                  <div className="col-span-2 sm:col-span-2">
                    <p className="text-xs text-muted">Booked at</p>
                    <p className="mt-1 text-sm font-medium text-text">{bookedAtFormatter.format(new Date(booking.bookedAt))}</p>
                  </div>
                </div>
              </article>
            )
          })}
        </section>
      )}
    </main>
  )
}
