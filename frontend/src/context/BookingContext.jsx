import { createContext, useCallback, useContext, useEffect, useMemo } from 'react'
import {
  cancelBooking as cancelBookingRequest,
  createBooking,
  getMyBookings as getMyBookingsRequest,
} from '../api/bookings.js'
import { getEvent } from '../api/events.js'
import { normalizeBooking } from '../api/normalizers.js'

const BookingContext = createContext(null)

export function BookingProvider({ children }) {
  useEffect(() => {
    localStorage.removeItem('kata-bookings')
  }, [])

  const getAvailableSeats = useCallback((event) => event.seatsLeft, [])

  const addBooking = useCallback(
    (event, tickets) => createBooking(event.id, tickets),
    [],
  )

  const loadBookings = useCallback(async () => {
    const bookings = await getMyBookingsRequest()
    return Promise.all(bookings.map(async (booking) => {
      const event = await getEvent(booking.event)
      return normalizeBooking(booking, event)
    }))
  }, [])

  const cancelBooking = useCallback(
    (bookingId) => cancelBookingRequest(bookingId),
    [],
  )

  const value = useMemo(() => ({
    addBooking,
    cancelBooking,
    getAvailableSeats,
    loadBookings,
  }), [addBooking, cancelBooking, getAvailableSeats, loadBookings])

  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>
}

export function useBookings() {
  const context = useContext(BookingContext)
  if (!context) {
    throw new Error('useBookings must be used within a BookingProvider')
  }
  return context
}
