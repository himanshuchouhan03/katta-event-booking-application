import api from './client.js'
import { normalizeEvent } from './normalizers.js'

function toSearchParams(filters = {}) {
  const params = {}
  const name = filters.search?.trim()
  if (name) params.name = name
  if (filters.category && filters.category !== 'All') {
    params.category = filters.category.toLowerCase()
  }
  if (filters.startDate) params.date_from = filters.startDate
  if (filters.endDate) params.date_to = filters.endDate
  if (filters.minPrice != null && filters.minPrice !== '') params.min_price = filters.minPrice
  if (filters.maxPrice != null && filters.maxPrice !== '') params.max_price = filters.maxPrice
  return params
}

export async function getEvents(filters = {}) {
  const searchTerm = filters.search?.trim()
  if (searchTerm) {
    const sharedParams = toSearchParams({ ...filters, search: '' })
    const responses = await Promise.all(
      ['name', 'venue'].map((field) => api.get('/events/search/', {
        params: { ...sharedParams, [field]: searchTerm },
      })),
    )
    const eventsById = new Map(
      responses.flatMap((response) => response.data).map((event) => [event.id, event]),
    )
    return [...eventsById.values()].map(normalizeEvent)
  }

  const params = toSearchParams(filters)
  const path = Object.keys(params).length ? '/events/search/' : '/events/'
  const response = await api.get(path, { params })
  return response.data.map(normalizeEvent)
}

export async function getAllEvents() {
  const response = await api.get('/events/search/')
  return response.data.map(normalizeEvent)
}

export async function getEvent(eventId) {
  const response = await api.get(`/events/${eventId}/`)
  return normalizeEvent(response.data)
}

export async function createEvent(eventData) {
  const response = await api.post('/events/', eventData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return normalizeEvent(response.data)
}

export async function updateEvent(eventId, eventData) {
  const response = await api.put(`/events/${eventId}/`, eventData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return normalizeEvent(response.data)
}

export async function deleteEvent(eventId) {
  await api.delete(`/events/${eventId}/`)
}

export async function addEventSeats(eventId, seats) {
  const response = await api.post(`/events/${eventId}/add-seats/`, { seats })
  return normalizeEvent(response.data)
}
