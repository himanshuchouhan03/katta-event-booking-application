import api from './client.js'

export async function registerAccount({ name, username, email, password }) {
  const payload = { email, password }
  if (username) payload.username = username
  else payload.name = name
  const response = await api.post('/auth/register/', payload)
  return response.data
}

export async function loginAccount({ email, password }) {
  const response = await api.post('/auth/login/', { email, password })
  return response.data
}
