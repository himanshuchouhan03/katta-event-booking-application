import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getEvents } from '../api/events.js'
import { getApiErrorMessage } from '../api/normalizers.js'
import BookingModal from '../components/BookingModal.jsx'
import EventCard from '../components/EventCard.jsx'
import EventCarousel from '../components/EventCarousel.jsx'
import EventFilters from '../components/EventFilters.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../context/ToastContext.jsx'

const emptyFilters = {
  search: '',
  category: 'All',
  startDate: '',
  endDate: '',
  minPrice: '',
  maxPrice: '',
}

/** Event discovery home with a featured carousel, filters, and responsive cards. */
export default function HomePage() {
  const { token } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const [filters, setFilters] = useState(emptyFilters)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [events, setEvents] = useState([])
  const [selectedEvent, setSelectedEvent] = useState(null)
  const requestId = useRef(0)

  const loadEvents = useCallback(async (nextFilters) => {
    const currentRequestId = ++requestId.current
    setLoading(true)
    setLoadError('')
    try {
      const results = await getEvents(nextFilters)
      if (currentRequestId === requestId.current) {
        setEvents(results.filter((event) => new Date(event.startsAt) > new Date()))
      }
    } catch (error) {
      if (currentRequestId === requestId.current) {
        const message = getApiErrorMessage(error, 'Events could not be loaded.')
        setLoadError(message)
        showToast(message, 'error')
      }
    } finally {
      if (currentRequestId === requestId.current) setLoading(false)
    }
  }, [showToast])

  useEffect(() => {
    if (!token) {
      setEvents([])
      setLoading(false)
      setLoadError('')
      return
    }
    loadEvents(filters)
  }, [filters, loadEvents, token])

  const updateFilter = (key, value) => {
    setFilters((current) => ({ ...current, [key]: value }))
  }

  const handleBook = (event) => {
    if (!token) {
      navigate('/login', { state: { from: { pathname: '/' } } })
      return
    }

    if (new Date(event.startsAt).getTime() <= Date.now()) {
      showToast('This event has already started.', 'error')
      return
    }
    if (event.seatsLeft < 1) {
      showToast('There are no seats left for this event.', 'error')
      return
    }

    setSelectedEvent(event)
  }

  return (
    <>
      <main className="page-shell pb-16">
      <section className="mx-auto max-w-7xl px-4 pt-4 sm:px-6 lg:px-8" aria-label="Filter events">
        <EventFilters filters={filters} onChange={updateFilter} onClear={() => setFilters(emptyFilters)} />
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-4 sm:px-6 lg:px-8">
        <EventCarousel events={events} onBook={handleBook} />
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8" aria-labelledby="upcoming-events-heading">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.2em] text-primary">Find your next moment</p>
            <h1 id="upcoming-events-heading" className="mt-2 text-2xl font-bold tracking-tight text-text sm:text-3xl">Upcoming Events</h1>
          </div>
          {!loading && (
            <p className="text-sm text-muted" aria-live="polite">
              {events.length} {events.length === 1 ? 'event' : 'events'}
            </p>
          )}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" aria-label="Loading events">
            {Array.from({ length: 8 }, (_, index) => (
              <div key={index} className="overflow-hidden rounded-2xl border border-border bg-surface">
                <div className="aspect-[3/4] animate-pulse bg-white/[0.06]" />
                <div className="space-y-3 p-4">
                  <div className="h-4 w-2/3 animate-pulse rounded bg-white/[0.07]" />
                  <div className="h-3 w-1/2 animate-pulse rounded bg-white/[0.05]" />
                  <div className="h-3 w-3/4 animate-pulse rounded bg-white/[0.05]" />
                  <div className="h-10 animate-pulse rounded-lg bg-white/[0.06]" />
                </div>
              </div>
            ))}
          </div>
        ) : !token ? (
          <div className="surface-card grid min-h-64 place-items-center px-6 py-10 text-center">
            <div className="max-w-sm">
              <h2 className="text-lg font-bold text-text">Log in to browse events</h2>
              <p className="mt-2 text-sm leading-6 text-muted">Sign in to see upcoming events and book tickets.</p>
              <Link to="/login" className="mt-5 inline-flex rounded-lg bg-primary px-4 py-2.5 text-sm font-bold text-white transition hover:bg-primary/90">
                Log in
              </Link>
            </div>
          </div>
        ) : loadError ? (
          <div className="surface-card p-6 text-sm text-danger" role="alert">{loadError}</div>
        ) : events.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {events.map((event) => (
              <EventCard key={event.id} event={event} onBook={handleBook} />
            ))}
          </div>
        ) : (
          <div className="surface-card grid min-h-64 place-items-center px-6 py-10 text-center">
            <div className="max-w-sm">
              <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-2xl text-primary" aria-hidden="true">⌕</span>
              <h2 className="mt-4 text-lg font-bold text-text">No events match those filters</h2>
              <p className="mt-2 text-sm leading-6 text-muted">Try another search or clear the filters to see all events.</p>
              <button
                type="button"
                onClick={() => setFilters(emptyFilters)}
                className="mt-5 rounded-lg border border-border px-4 py-2 text-sm font-semibold text-text transition hover:border-primary hover:text-primary"
              >
                Clear filters
              </button>
            </div>
          </div>
        )}
      </section>
      </main>
      {selectedEvent && (
        <BookingModal
          key={selectedEvent.id}
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
          onBooked={() => loadEvents(filters)}
        />
      )}
    </>
  )
}
