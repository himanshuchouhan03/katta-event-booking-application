const categoryLabels = {
  concert: 'Concert',
  conference: 'Conference',
  sports: 'Sports',
  theatre: 'Theatre',
}

export function normalizeEvent(event) {
  const price = Number(event.ticket_price)

  return {
    ...event,
    category: categoryLabels[event.category] || event.category,
    categoryValue: event.category,
    startsAt: event.start_datetime,
    priceMin: price,
    priceMax: price,
    ticketPrice: price,
    seatsLeft: event.seats_available,
    image: event.poster || event.image_url || '',
  }
}

export function normalizeBooking(booking, event) {
  return {
    id: booking.id,
    eventId: event.id,
    eventName: event.name,
    venue: event.venue,
    startsAt: event.start_datetime,
    tickets: booking.tickets,
    totalPrice: Number(booking.total_price),
    bookedAt: booking.booked_at,
    status: booking.status === 'cancelled' ? 'Cancelled' : 'Confirmed',
  }
}

export function getApiErrorMessage(error, fallback) {
  return error.response?.data?.error || fallback
}
