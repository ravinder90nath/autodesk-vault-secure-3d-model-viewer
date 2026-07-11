const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

function getToken() {
  return localStorage.getItem('vault_token')
}

function authHeaders(extra = {}) {
  const token = getToken()
  return {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...extra,
  }
}

async function request(method, path, body, isFormData = false) {
  const headers = authHeaders(isFormData ? {} : { 'Content-Type': 'application/json' })
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: isFormData ? body : body ? JSON.stringify(body) : undefined,
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.message || 'Request failed')
  return data
}

// ── Auth ──
export const authApi = {
  login: (username, password) => request('POST', '/auth/login', { username, password }),
  me:    ()                   => request('GET',  '/auth/me'),
}

// ── Models ──
export const modelsApi = {
  getAll:    (category) => request('GET', `/models${category ? `?category=${encodeURIComponent(category)}` : ''}`),
  getOne:    (id)       => request('GET', `/models/${id}`),
  create:    (formData) => request('POST', '/models', formData, true),
  update:    (id, data) => request('PUT', `/models/${id}`, data),
  delete:    (id)       => request('DELETE', `/models/${id}`),
  getCategories: ()     => request('GET', '/models/categories/list'),
}
