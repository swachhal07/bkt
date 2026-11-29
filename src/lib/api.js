/* Client for the BKT content API (server/). Set VITE_API_URL to the API's
   address, e.g. VITE_API_URL=http://localhost:4000 in .env.local. With no
   VITE_API_URL the public site runs on its bundled data and the admin panel
   says the API is not connected. */
export const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '')
export const apiEnabled = Boolean(API_URL)

export class ApiError extends Error {
  constructor(message, status, fields) {
    super(message)
    this.status = status
    this.fields = fields || {}
  }
}

export async function api(path, { method = 'GET', body, token, form, signal } = {}) {
  if (!apiEnabled) throw new ApiError('The content API is not connected (VITE_API_URL is not set).', 0)
  const headers = {}
  if (token) headers.Authorization = `Bearer ${token}`
  if (body !== undefined && !form) headers['Content-Type'] = 'application/json'
  let res
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: form ?? (body !== undefined ? JSON.stringify(body) : undefined),
      signal,
    })
  } catch (err) {
    if (err.name === 'AbortError') throw err
    throw new ApiError('Could not reach the server. Check your connection and try again.', 0)
  }
  if (res.status === 204) return null
  const data = await res.json().catch(() => null)
  if (!res.ok) throw new ApiError(data?.error || `Request failed (${res.status}).`, res.status, data?.fields)
  return data
}
