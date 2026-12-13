import { useCallback, useEffect, useRef, useState } from 'react'
import {
  addEventSeats,
  createEvent,
  deleteEvent,
  getAllEvents,
  updateEvent,
} from '../api/events.js'
import { getApiErrorMessage } from '../api/normalizers.js'
import { useToast } from '../context/ToastContext.jsx'

const emptyEvent = {
  code: '',
  name: '',
  venue: '',
  category: 'concert',
  start_datetime: '',
  ticket_price: '',
  seats_available: 0,
  image_url: '',
}

const dateFormatter = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
})

const currencyFormatter = new Intl.NumberFormat('en-IN')

function toLocalDateTimeValue(value) {
  const date = new Date(value)
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16)
}

/** Provides event CRUD and seat management for authenticated admins. */
export default function AdminPage() {
  const { showToast } = useToast()
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [pageError, setPageError] = useState('')
  const [formError, setFormError] = useState('')
  const [form, setForm] = useState(emptyEvent)
  const [editingId, setEditingId] = useState(null)
  const [seatAmounts, setSeatAmounts] = useState({})
  const [posterFile, setPosterFile] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const posterInputRef = useRef(null)

  const refreshEvents = useCallback(async () => {
    setLoading(true)
    setPageError('')
    try {
      setEvents(await getAllEvents())
    } catch (error) {
      const message = getApiErrorMessage(error, 'Events could not be loaded.')
      setPageError(message)
      showToast(message, 'error')
    } finally {
      setLoading(false)
    }
  }, [showToast])

  useEffect(() => {
    refreshEvents()
  }, [refreshEvents])

  const resetForm = () => {
    setForm(emptyEvent)
    setEditingId(null)
    setFormError('')
    setPosterFile(null)
    if (posterInputRef.current) posterInputRef.current.value = ''
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setFormError('')
    setSubmitting(true)

    const eventFields = {
      ...form,
      start_datetime: new Date(form.start_datetime).toISOString(),
      ticket_price: Number(form.ticket_price).toFixed(2),
      seats_available: Number(form.seats_available),
      image_url: form.image_url.trim(),
    }
    const payload = new FormData()
    Object.entries(eventFields).forEach(([key, value]) => {
      payload.append(key, String(value))
    })
    if (posterFile) payload.append('poster', posterFile)

    try {
      if (editingId === null) {
        await createEvent(payload)
        showToast('Event created.', 'success')
      } else {
        await updateEvent(editingId, payload)
        showToast('Event updated.', 'success')
      }
      resetForm()
      await refreshEvents()
    } catch (error) {
      const message = getApiErrorMessage(error, 'Event could not be saved.')
      setFormError(message)
      showToast(message, 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const startEditing = (event) => {
    setForm({
      code: event.code,
      name: event.name,
      venue: event.venue,
      category: event.categoryValue,
      start_datetime: toLocalDateTimeValue(event.startsAt),
      ticket_price: event.ticketPrice,
      seats_available: event.seatsLeft,
      image_url: event.image_url || '',
    })
    setEditingId(event.id)
    setFormError('')
    setPosterFile(null)
    if (posterInputRef.current) posterInputRef.current.value = ''
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDelete = async (event) => {
    if (!window.confirm(`Delete "${event.name}"? This cannot be undone.`)) return

    try {
      await deleteEvent(event.id)
      showToast('Event deleted.', 'success')
      await refreshEvents()
    } catch (error) {
      showToast(getApiErrorMessage(error, 'Event could not be deleted.'), 'error')
    }
  }

  const handleAddSeats = async (event) => {
    const seats = Number(seatAmounts[event.id])
    if (!Number.isInteger(seats) || seats < 1) {
      showToast('Enter a whole number of seats greater than zero.', 'error')
      return
    }

    try {
      await addEventSeats(event.id, seats)
      setSeatAmounts((current) => ({ ...current, [event.id]: '' }))
      showToast('Seats added.', 'success')
      await refreshEvents()
    } catch (error) {
      showToast(getApiErrorMessage(error, 'Seats could not be added.'), 'error')
    }
  }

  const updateForm = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }))
  }

  return (
    <main className="page-shell mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
      <p className="text-xs font-bold uppercase tracking-[.2em] text-accent">Kata management</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-text sm:text-4xl">Admin dashboard</h1>
      <p className="mt-3 text-muted">Create events, update details, and manage ticket availability.</p>

      <section className="surface-card mt-8 p-5 sm:p-7" aria-labelledby="event-form-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="event-form-heading" className="text-xl font-bold text-text">
            {editingId === null ? 'Create event' : 'Edit event'}
          </h2>
          {editingId !== null && (
            <button type="button" onClick={resetForm} className="text-sm font-semibold text-muted hover:text-text">
              Stop editing
            </button>
          )}
        </div>

        <form className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" onSubmit={handleSubmit}>
          <label className="text-sm font-medium text-muted">
            Event code
            <input required value={form.code} onChange={(event) => updateForm('code', event.target.value)} className="form-input" />
          </label>
          <label className="text-sm font-medium text-muted">
            Event name
            <input required value={form.name} onChange={(event) => updateForm('name', event.target.value)} className="form-input" />
          </label>
          <label className="text-sm font-medium text-muted">
            Venue
            <input required value={form.venue} onChange={(event) => updateForm('venue', event.target.value)} className="form-input" />
          </label>
          <label className="text-sm font-medium text-muted">
            Category
            <input
              required
              list="event-category-options"
              maxLength={50}
              value={form.category}
              onChange={(event) => updateForm('category', event.target.value)}
              className="form-input"
              placeholder="Choose or type a category"
            />
            <datalist id="event-category-options">
              <option value="concert" />
              <option value="conference" />
              <option value="sports" />
              <option value="theatre" />
            </datalist>
          </label>
          <label className="text-sm font-medium text-muted">
            Start date and time
            <input required type="datetime-local" value={form.start_datetime} onChange={(event) => updateForm('start_datetime', event.target.value)} className="form-input" style={{ colorScheme: 'dark' }} />
          </label>
          <label className="text-sm font-medium text-muted">
            Ticket price
            <input required type="number" min="0.01" step="0.01" value={form.ticket_price} onChange={(event) => updateForm('ticket_price', event.target.value)} className="form-input" />
          </label>
          <label className="text-sm font-medium text-muted">
            Available seats
            <input required type="number" min="0" step="1" value={form.seats_available} onChange={(event) => updateForm('seats_available', event.target.value)} className="form-input" />
          </label>
          <label className="text-sm font-medium text-muted sm:col-span-2">
            Poster image URL (optional)
            <input type="url" value={form.image_url} onChange={(event) => updateForm('image_url', event.target.value)} className="form-input" />
          </label>
          <label className="text-sm font-medium text-muted sm:col-span-2">
            Upload poster (PNG, JPG, or WebP, max 5 MB)
            <input
              ref={posterInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(event) => setPosterFile(event.target.files?.[0] || null)}
              className="form-input file:mr-3 file:rounded-md file:border-0 file:bg-primary file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white"
            />
            {posterFile && <span className="mt-1 block text-xs text-muted">{posterFile.name}</span>}
          </label>

          {formError && <p className="text-sm text-danger sm:col-span-2 lg:col-span-3" role="alert">{formError}</p>}
          <div className="flex gap-3 sm:col-span-2 lg:col-span-3">
            <button type="submit" disabled={submitting} className="rounded-lg bg-primary px-5 py-2.5 text-sm font-bold text-white hover:bg-primary/90 disabled:opacity-60">
              {submitting ? 'Saving...' : editingId === null ? 'Create event' : 'Save changes'}
            </button>
          </div>
        </form>
      </section>

      <section className="mt-10" aria-labelledby="events-management-heading">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="events-management-heading" className="text-2xl font-bold text-text">Events</h2>
            <p className="mt-1 text-sm text-muted">Manage event details and remaining seats.</p>
          </div>
          <button type="button" onClick={refreshEvents} className="rounded-lg border border-border px-4 py-2 text-sm font-semibold text-text hover:border-primary">
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="surface-card mt-5 p-6 text-sm text-muted" role="status">Loading events...</div>
        ) : pageError ? (
          <div className="surface-card mt-5 p-6 text-sm text-danger" role="alert">{pageError}</div>
        ) : events.length === 0 ? (
          <div className="surface-card mt-5 p-6 text-sm text-muted">No events found. Create one to get started.</div>
        ) : (
          <div className="mt-5 space-y-4">
            {events.map((event) => (
              <article key={event.id} className="surface-card flex flex-col gap-5 p-5 lg:flex-row lg:items-center lg:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg font-bold text-text">{event.name}</h3>
                    <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">{event.category}</span>
                  </div>
                  <p className="mt-1 text-sm text-muted">{event.code} · {event.venue}</p>
                  <p className="mt-1 text-sm text-muted">{dateFormatter.format(new Date(event.startsAt))}</p>
                  <p className="mt-2 text-sm font-semibold text-accent">
                    ₹{currencyFormatter.format(event.ticketPrice)} <span className="font-normal text-muted">· {event.seatsLeft} seats</span>
                  </p>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <label className="flex items-center gap-2 text-sm text-muted">
                    <span className="sr-only">Seats to add for {event.name}</span>
                    <input
                      type="number"
                      min="1"
                      step="1"
                      value={seatAmounts[event.id] || ''}
                      onChange={(inputEvent) => setSeatAmounts((current) => ({ ...current, [event.id]: inputEvent.target.value }))}
                      placeholder="+ seats"
                      className="form-input w-28"
                    />
                    <button type="button" onClick={() => handleAddSeats(event)} className="whitespace-nowrap rounded-lg border border-border px-3 py-2 text-sm font-semibold text-text hover:border-primary">
                      Add seats
                    </button>
                  </label>
                  <button type="button" onClick={() => startEditing(event)} className="rounded-lg border border-border px-4 py-2 text-sm font-semibold text-text hover:border-primary">
                    Edit
                  </button>
                  <button type="button" onClick={() => handleDelete(event)} className="rounded-lg border border-danger/40 px-4 py-2 text-sm font-semibold text-danger hover:bg-danger/10">
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}
