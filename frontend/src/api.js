const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

function getToken() {
  return localStorage.getItem('kira_token')
}

function authHeaders() {
  const token = getToken()
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  }
}

// ─── Session Cache ────────────────────────────────────────

// Products: cached for 2 minutes only — so new products appear quickly
const PRODUCTS_CACHE_KEY = 'kira_cache_products'
const PRODUCTS_CACHE_TTL = 2 * 60 * 1000 // 2 minutes in ms

function productsFromStorage() {
  try {
    const raw = sessionStorage.getItem(PRODUCTS_CACHE_KEY)
    if (!raw) return null
    const { data, ts } = JSON.parse(raw)
    if (Date.now() - ts > PRODUCTS_CACHE_TTL) {
      sessionStorage.removeItem(PRODUCTS_CACHE_KEY)
      return null
    }
    return data
  } catch { return null }
}

function productsToStorage(data) {
  try { sessionStorage.setItem(PRODUCTS_CACHE_KEY, JSON.stringify({ data, ts: Date.now() })) }
  catch { /* quota exceeded — skip silently */ }
}

// Settings: sessionStorage cache (persists across page reloads within the tab)
// + in-memory promise cache so concurrent callers (Hero + Categories) share ONE fetch.
const SETTINGS_CACHE_KEY = 'kira_cache_settings'

function settingsFromStorage() {
  try {
    const raw = sessionStorage.getItem(SETTINGS_CACHE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch { return null }
}

function settingsToStorage(data) {
  try { sessionStorage.setItem(SETTINGS_CACHE_KEY, JSON.stringify(data)) }
  catch { /* quota exceeded (large base64 images) — skip silently */ }
}

let settingsPromise = null

// ─── Public ───────────────────────────────────────────────

export async function fetchProducts(category = 'all') {
  const cached = productsFromStorage()
  if (cached) {
    return category === 'all' ? cached : cached.filter(p => p.category === category)
  }

  const res = await fetch(`${BASE}/products`)
  if (!res.ok) throw new Error('Failed to fetch products')
  const data = await res.json()

  productsToStorage(data)
  return category === 'all' ? data : data.filter(p => p.category === category)
}

// ─── Auth ─────────────────────────────────────────────────

export async function login(username, password) {
  const res = await fetch(`${BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error || 'Login failed')
  return data
}

export async function verifyToken() {
  const res = await fetch(`${BASE}/auth/verify`, {
    headers: authHeaders()
  })
  return res.ok
}

// ─── Admin ────────────────────────────────────────────────

export async function fetchAllProducts() {
  const res = await fetch(`${BASE}/products/admin/all`, { headers: authHeaders() })
  if (!res.ok) throw new Error('Unauthorized')
  return res.json()
}

export async function createProduct(data) {
  const res = await fetch(`${BASE}/products`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(data)
  })
  const result = await res.json()
  if (!res.ok) throw new Error(result.error || 'Failed to create product')
  sessionStorage.removeItem(PRODUCTS_CACHE_KEY)
  return result
}

export async function updateProduct(id, data) {
  const res = await fetch(`${BASE}/products/${id}`, {
    method: 'PUT',
    headers: authHeaders(),
    body: JSON.stringify(data)
  })
  const result = await res.json()
  if (!res.ok) throw new Error(result.error || 'Failed to update product')
  sessionStorage.removeItem(PRODUCTS_CACHE_KEY)
  return result
}

export async function toggleProduct(id) {
  const res = await fetch(`${BASE}/products/${id}/toggle`, {
    method: 'PATCH',
    headers: authHeaders()
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error || 'Failed to toggle')
  sessionStorage.removeItem(PRODUCTS_CACHE_KEY)
  return data
}

export async function deleteProduct(id) {
  const res = await fetch(`${BASE}/products/${id}`, {
    method: 'DELETE',
    headers: authHeaders()
  })
  if (!res.ok) throw new Error('Failed to delete product')
  sessionStorage.removeItem(PRODUCTS_CACHE_KEY)
  return res.json()
}

// ─── Settings ─────────────────────────────────────────────

export async function fetchSettings() {
  // 1. Return cached session data immediately (survives page reloads)
  const cached = settingsFromStorage()
  if (cached) return cached

  // 2. Otherwise, use shared in-memory promise so Hero + Categories
  //    don't fire two parallel requests on first load
  if (!settingsPromise) {
    settingsPromise = fetch(`${BASE}/settings`)
      .then(res => {
        if (!res.ok) throw new Error('Failed to fetch settings')
        return res.json()
      })
      .then(data => {
        settingsToStorage(data)  // persist for next reload
        return data
      })
      .catch(err => {
        settingsPromise = null   // clear so next call retries
        throw err
      })
  }
  return settingsPromise
}

export async function updateSettings(data) {
  const res = await fetch(`${BASE}/settings`, {
    method: 'PUT',
    headers: authHeaders(),
    body: JSON.stringify(data)
  })
  const result = await res.json()
  if (!res.ok) throw new Error(result.error || 'Failed to update settings')
  settingsPromise = null                              // clear in-memory cache
  sessionStorage.removeItem(SETTINGS_CACHE_KEY)      // clear session cache
  return result
}