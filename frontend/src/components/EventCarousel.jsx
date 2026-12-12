import { useEffect, useRef, useState } from 'react'

const dateFormatter = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
})

/** Featured event carousel with timed rotation and touch-friendly navigation. */
export default function EventCarousel({ events, onBook }) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const touchStartX = useRef(null)

  useEffect(() => {
    if (paused || events.length < 2) return undefined

    const timer = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % events.length)
    }, 4000)

    return () => window.clearInterval(timer)
  }, [events.length, paused])

  if (events.length === 0) return null

  const currentIndex = activeIndex % events.length
  const activeEvent = events[currentIndex]
  const eventStarted = new Date(activeEvent.startsAt).getTime() <= Date.now()
  const unavailable = eventStarted || activeEvent.seatsLeft < 1
  const goToPrevious = () => setActiveIndex((index) => (index - 1 + events.length) % events.length)
  const goToNext = () => setActiveIndex((index) => (index + 1) % events.length)

  const handleTouchStart = (event) => {
    touchStartX.current = event.changedTouches[0].clientX
  }

  const handleTouchEnd = (event) => {
    if (touchStartX.current === null) return

    const distance = event.changedTouches[0].clientX - touchStartX.current
    if (Math.abs(distance) > 48) {
      if (distance > 0) goToPrevious()
      else goToNext()
    }
    touchStartX.current = null
  }

  return (
    <section
      className="relative isolate overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl"
      aria-label="Featured upcoming events"
      aria-roledescription="carousel"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div
        key={activeEvent.id}
        className="relative flex min-h-[360px] items-end overflow-hidden bg-cover bg-center px-6 py-8 sm:min-h-[420px] sm:px-10 sm:py-10 lg:min-h-[460px] lg:px-14"
        style={{
          backgroundImage: activeEvent.image
            ? `linear-gradient(90deg, rgba(15,15,20,.96) 0%, rgba(15,15,20,.82) 42%, rgba(15,15,20,.24) 100%), linear-gradient(0deg, rgba(15,15,20,.65), transparent 55%), url("${activeEvent.image}")`
            : 'linear-gradient(90deg, rgba(15,15,20,.96), rgba(15,15,20,.55)), linear-gradient(135deg, #1A1A23, #2A2A36)',
        }}
      >
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-primary/20 via-surface to-bg" />
        <div className="mx-8 max-w-2xl pb-12 sm:mx-0 sm:pb-10">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-white/15 bg-black/30 px-3 py-1 text-xs font-bold uppercase tracking-wider text-white/90 backdrop-blur">
              Featured event
            </span>
            <span className="rounded-full bg-primary/20 px-3 py-1 text-xs font-semibold text-white">
              {activeEvent.category}
            </span>
          </div>
          <h2 className="max-w-xl text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
            {activeEvent.name}
          </h2>
          <p className="mt-3 text-sm text-white/75 sm:text-base">{activeEvent.venue}</p>
          <p className="mt-1 text-sm font-medium text-white/90">
            {dateFormatter.format(new Date(activeEvent.startsAt))}
          </p>
          <button
            type="button"
            onClick={() => onBook(activeEvent)}
            disabled={unavailable}
            className="mt-6 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white shadow-glow transition hover:-translate-y-0.5 hover:bg-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
          >
            {eventStarted ? 'Started' : activeEvent.seatsLeft < 1 ? 'Sold Out' : 'Book Now'}
            {!unavailable && <span className="ml-1" aria-hidden="true">→</span>}
          </button>
        </div>

        <button
          type="button"
          aria-label="Previous event"
          onClick={goToPrevious}
          className="absolute left-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-white/15 bg-black/35 text-xl text-white backdrop-blur transition hover:bg-black/60 sm:left-5"
        >
          ‹
        </button>
        <button
          type="button"
          aria-label="Next event"
          onClick={goToNext}
          className="absolute right-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-white/15 bg-black/35 text-xl text-white backdrop-blur transition hover:bg-black/60 sm:right-5"
        >
          ›
        </button>

        <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-2" role="group" aria-label="Choose featured event">
          {events.map((event, index) => (
            <button
              key={event.id}
              type="button"
              aria-label={`Go to event ${index + 1}: ${event.name}`}
              aria-current={index === currentIndex ? 'true' : undefined}
              onClick={() => setActiveIndex(index)}
              className={`h-2 rounded-full transition-all ${index === currentIndex ? 'w-7 bg-primary' : 'w-2 bg-white/45 hover:bg-white/80'}`}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
