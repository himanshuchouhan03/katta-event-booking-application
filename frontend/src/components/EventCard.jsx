const dateFormatter = new Intl.DateTimeFormat('en-IN', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
})

const currencyFormatter = new Intl.NumberFormat('en-IN')

/** Poster-style event card with availability and booking state. */
export default function EventCard({ event, onBook }) {
  const started = new Date(event.startsAt).getTime() <= Date.now()
  const soldOut = event.seatsLeft <= 0
  const unavailableLabel = started ? 'Started' : soldOut ? 'Sold Out' : null
  const price = event.priceMin === event.priceMax
    ? `₹${currencyFormatter.format(event.priceMin)}`
    : `₹${currencyFormatter.format(event.priceMin)} - ₹${currencyFormatter.format(event.priceMax)}`

  return (
    <article className="group overflow-hidden rounded-2xl border border-border bg-surface transition duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-glow">
      <div className="relative aspect-[3/4] overflow-hidden bg-gradient-to-br from-primary/20 via-surface to-accent/10">
        {event.image && (
          <img
            src={event.image}
            alt={`${event.name} event poster`}
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-black/20" />
        <span className="absolute left-3 top-3 rounded-full border border-white/10 bg-black/55 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
          {event.category}
        </span>
        {unavailableLabel && (
          <span className="absolute right-3 top-3 rounded-full bg-black/70 px-3 py-1 text-xs font-bold text-white backdrop-blur">
            {unavailableLabel}
          </span>
        )}
        <div className="absolute inset-x-4 bottom-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-white/70">{event.venue}</p>
          <h2 className="mt-1 text-xl font-bold leading-tight text-white">{event.name}</h2>
        </div>
      </div>

      <div className="space-y-3 p-4">
        <p className="text-sm leading-5 text-muted">{dateFormatter.format(new Date(event.startsAt))}</p>
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-bold text-accent">{price}</p>
          {event.seatsLeft > 0 && event.seatsLeft < 10 && !started ? (
            <p className="text-right text-xs font-semibold text-danger">Few seats left</p>
          ) : event.seatsLeft > 0 && !started ? (
            <p className="text-right text-xs text-muted">{event.seatsLeft} seats left</p>
          ) : null}
        </div>
        <button
          type="button"
          disabled={Boolean(unavailableLabel)}
          onClick={() => onBook(event)}
          className={`w-full rounded-lg px-4 py-2.5 text-sm font-bold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
            unavailableLabel
              ? 'cursor-not-allowed border border-border bg-bg text-muted'
              : 'bg-primary text-white hover:bg-primary/90'
          }`}
        >
          {unavailableLabel || 'Book'}
        </button>
      </div>
    </article>
  )
}
