import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { useAuth } from './AuthContext.jsx'

const BookingContext = createContext(null)
const STORAGE_KEY = 'kata-bookings'

const readStoredBookings = () => {
  const storedBookings = localStorage.getItem(STORAGE_KEY)
  if (!storedBookings) return []

  const parsedBookings = JSON.parse(storedBookings)
  if (!Array.isArray(parsedBookings)) {
    throw new Error('Saved booking data is invalid.')
  }
  return parsedBookings
}

/** Stores mock bookings locally until the booking API is connected. */
export function BookingProvider({ children }) {
  const { user } = useAuth()
  const [bookings, setBookings] = useState(readStoredBookings)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings))
  }, [bookings])

  const getAvailableSeats = useCallback((event) => {
    const reservedSeats = bookings.reduce((total, booking) => {
      if (booking.eventId === event.id && booking.status === 'Confirmed') {
        return total + booking.tickets
      }
      return total
    }, 0)
    return Math.max(0, event.seatsLeft - reservedSeats)
  }, [bookings])

  const addBooking = useCallback((event, tickets) => {
    if (!Number.isInteger(tickets) || tickets < 1) {
      throw new Error('Choose at least one ticket.')
    }
    if (new Date(event.startsAt).getTime() <= Date.now()) {
      throw new Error('This event has already started.')
    }

    const availableSeats = getAvailableSeats(event)
    if (availableSeats < 1) {
      throw new Error('There are no seats left for this event.')
    }
    if (tickets > availableSeats) {
      throw new Error(`Only ${availableSeats} ${availableSeats === 1 ? 'seat is' : 'seats are'} available.`)
    }

    const booking = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      eventId: event.id,
      eventName: event.name,
      venue: event.venue,
      startsAt: event.startsAt,
      tickets,
      totalPrice: event.priceMin * tickets,
      bookedAt: new Date().toISOString(),
      status: 'Confirmed',
      userEmail: user?.email || '',
    }

    setBookings((current) => [...current, booking])
    return booking
  }, [getAvailableSeats, user])

  const cancelBooking = useCallback((bookingId) => {
    const booking = bookings.find((item) => item.id === bookingId)
    if (!booking || booking.userEmail !== user?.email) {
      throw new Error('This booking could not be found.')
    }
    if (booking.status !== 'Confirmed') {
      throw new Error('This booking has already been cancelled.')
    }
    if (new Date(booking.startsAt).getTime() <= Date.now()) {
      throw new Error('This event has already started, so the booking cannot be cancelled.')
    }

    setBookings((current) => current.map((item) => (
      item.id === bookingId ? { ...item, status: 'Cancelled' } : item
    )))
  }, [bookings, user])

  const value = useMemo(() => ({
    bookings,
    addBooking,
    cancelBooking,
    getAvailableSeats,
  }), [bookings, addBooking, cancelBooking, getAvailableSeats])

  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>
}

/** Reads mock booking state and booking actions. */
export function useBookings() {
  const context = useContext(BookingContext)
  if (!context) {
    throw new Error('useBookings must be used within a BookingProvider')
  }
  return context
}
