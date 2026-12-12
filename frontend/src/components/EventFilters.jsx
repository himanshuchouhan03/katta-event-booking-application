import { useState } from 'react'

const categories = ['All', 'Concert', 'Conference', 'Sports', 'Theatre']

/** Compact event search bar with expandable category, date, and price filters. */
export default function EventFilters({ filters, onChange, onClear }) {
  const [filtersOpen, setFiltersOpen] = useState(false)
  const hasActiveFilters = filters.category !== 'All'
    || filters.startDate
    || filters.endDate
    || filters.minPrice
    || filters.maxPrice

  return (
    <div className="relative z-20">
      <div className="flex items-center gap-2 rounded-xl border border-border bg-surface p-2 shadow-lg shadow-black/10">
        <label className="flex min-w-0 flex-1 items-center gap-3 px-2">
          <span className="shrink-0 text-lg text-muted" aria-hidden="true">⌕</span>
          <span className="sr-only">Search by event name or venue</span>
          <input
            type="search"
            value={filters.search}
            onChange={(event) => onChange('search', event.target.value)}
            placeholder="Search events or venues"
            className="h-10 min-w-0 flex-1 bg-transparent text-sm text-text outline-none placeholder:text-muted/70"
          />
        </label>

        <div className="relative shrink-0">
          <button
            type="button"
            aria-label="More filters"
            aria-expanded={filtersOpen}
            aria-controls="event-filter-options"
            onClick={() => setFiltersOpen((open) => !open)}
            className="relative grid h-10 w-10 place-items-center rounded-lg border border-border bg-bg text-lg leading-none text-text transition hover:border-primary/60 hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <svg viewBox="0 0 20 20" className="h-5 w-5" fill="currentColor" aria-hidden="true">
              <circle cx="4" cy="10" r="1.5" />
              <circle cx="10" cy="10" r="1.5" />
              <circle cx="16" cy="10" r="1.5" />
            </svg>
            {hasActiveFilters && <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-primary" />}
          </button>

          {filtersOpen && (
            <div
              id="event-filter-options"
              className="absolute right-0 top-full mt-2 w-[min(21rem,calc(100vw-2rem))] rounded-xl border border-border bg-surface p-4 shadow-2xl"
              aria-label="More event filters"
            >
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-sm font-bold text-text">More filters</h2>
                <button
                  type="button"
                  onClick={onClear}
                  className="rounded px-2 py-1 text-xs font-semibold text-muted transition hover:text-primary"
                >
                  Clear all
                </button>
              </div>

              <div className="mt-4">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">Category</p>
                <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
                  {categories.map((category) => (
                    <button
                      key={category}
                      type="button"
                      aria-pressed={filters.category === category}
                      onClick={() => onChange('category', category)}
                      className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                        filters.category === category
                          ? 'border-primary bg-primary text-white'
                          : 'border-border bg-bg text-muted hover:border-muted/60 hover:text-text'
                      }`}
                    >
                      {category}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <label className="block text-xs font-medium text-muted">
                  From date
                  <input
                    type="date"
                    value={filters.startDate}
                    onChange={(event) => onChange('startDate', event.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-border bg-bg px-2.5 py-2 text-sm text-text outline-none transition focus:border-primary"
                    style={{ colorScheme: 'dark' }}
                  />
                </label>
                <label className="block text-xs font-medium text-muted">
                  To date
                  <input
                    type="date"
                    value={filters.endDate}
                    onChange={(event) => onChange('endDate', event.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-border bg-bg px-2.5 py-2 text-sm text-text outline-none transition focus:border-primary"
                    style={{ colorScheme: 'dark' }}
                  />
                </label>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-3">
                <label className="block text-xs font-medium text-muted">
                  Min price
                  <span className="relative mt-1.5 block">
                    <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-sm" aria-hidden="true">₹</span>
                    <input
                      type="number"
                      min="0"
                      value={filters.minPrice}
                      onChange={(event) => onChange('minPrice', event.target.value)}
                      placeholder="Any"
                      className="w-full rounded-lg border border-border bg-bg py-2 pl-7 pr-2.5 text-sm text-text outline-none transition placeholder:text-muted/60 focus:border-primary"
                    />
                  </span>
                </label>
                <label className="block text-xs font-medium text-muted">
                  Max price
                  <span className="relative mt-1.5 block">
                    <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-sm" aria-hidden="true">₹</span>
                    <input
                      type="number"
                      min="0"
                      value={filters.maxPrice}
                      onChange={(event) => onChange('maxPrice', event.target.value)}
                      placeholder="Any"
                      className="w-full rounded-lg border border-border bg-bg py-2 pl-7 pr-2.5 text-sm text-text outline-none transition placeholder:text-muted/60 focus:border-primary"
                    />
                  </span>
                </label>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
