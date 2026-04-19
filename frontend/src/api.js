const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

function getAdminToken()    { return localStorage.getItem('kira_token') }
function getCustomerToken() { return localStorage.getItem('kira_customer_token') }

function adminHeaders() {
  const t = getAdminToken()
  return { 'Content-Type': 'application/json', ...(t ? { Authorization: `Bearer ${t}` } : {}) }
}
function customerHeaders() {
  const t = getCustomerToken()
  return { 'Content-Type': 'application/json', ...(t ? { Authorization: `Bearer ${t}` } : {}) }
}

// ─── Products cache ───────────────────────────────────────
const PRODUCTS_CACHE_KEY = 'kira_cache_products'
const PRODUCTS_CACHE_TTL = 2 * 60 * 1000

function productsFromStorage() {
  try {
    const raw = sessionStorage.getItem(PRODUCTS_CACHE_KEY)
    if (!raw) return null
    const { data, ts } = JSON.parse(raw)
    if (Date.now() - ts > PRODUCTS_CACHE_TTL) { sessionStorage.removeItem(PRODUCTS_CACHE_KEY); return null }
    return data
  } catch { return null }
}
function productsToStorage(data) {
  try { sessionStorage.setItem(PRODUCTS_CACHE_KEY, JSON.stringify({ data, ts: Date.now() })) } catch {}
}

const SETTINGS_CACHE_KEY = 'kira_cache_settings'
function settingsFromStorage() {
  try { const r = sessionStorage.getItem(SETTINGS_CACHE_KEY); return r ? JSON.parse(r) : null } catch { return null }
}
function settingsToStorage(data) {
  try { sessionStorage.setItem(SETTINGS_CACHE_KEY, JSON.stringify(data)) } catch {}
}
let settingsPromise = null

// ─── Public: Products ─────────────────────────────────────
export async function fetchProducts(category = 'all') {
  const cached = productsFromStorage()
  if (cached) return category === 'all' ? cached : cached.filter(p => p.category === category)
  const res = await fetch(`${BASE}/products`)
  if (!res.ok) throw new Error('Failed to fetch products')
  const data = await res.json()
  productsToStorage(data)
  return category === 'all' ? data : data.filter(p => p.category === category)
}
export async function fetchProduct(id) {
  const cached = productsFromStorage()
  if (cached) { const f = cached.find(p => p._id === id); if (f) return f }
  const res = await fetch(`${BASE}/products/${id}`)
  if (!res.ok) throw new Error('Product not found')
  return res.json()
}

// ─── Customer Auth ────────────────────────────────────────
export async function customerRegister({ name, email, password, phone }) {
  const res = await fetch(`${BASE}/customers/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password, phone })
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error || 'فشل إنشاء الحساب')
  return data // { token, customer }
}
export async function customerLogin({ email, password }) {
  const res = await fetch(`${BASE}/customers/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error || 'فشل تسجيل الدخول')
  return data // { token, customer }
}
export async function fetchCustomerProfile() {
  const res = await fetch(`${BASE}/customers/me`, { headers: customerHeaders() })
  if (!res.ok) throw new Error('Unauthorized')
  return res.json()
}

// ─── Public: Reviews ─────────────────────────────────────
export async function fetchReviews(productId) {
  const res = await fetch(`${BASE}/reviews/${productId}`)
  if (!res.ok) throw new Error('Failed to fetch reviews')
  return res.json()
}
export async function fetchFeaturedReviews() {
  const res = await fetch(`${BASE}/reviews/featured`)
  if (!res.ok) throw new Error('Failed to fetch featured reviews')
  return res.json()
}

// createReview — requires customer JWT, name comes from server-side JWT
export async function createReview(productId, { rating, comment }) {
  const res = await fetch(`${BASE}/reviews/${productId}`, {
    method: 'POST',
    headers: customerHeaders(),
    body: JSON.stringify({ rating, comment })
  })
  const result = await res.json()
  if (!res.ok) throw new Error(result.error || 'Failed to submit review')
  return result
}

// ─── Admin: Reviews ───────────────────────────────────────
export async function fetchAllReviews() {
  const res = await fetch(`${BASE}/reviews/all-admin`, { headers: adminHeaders() })
  if (!res.ok) throw new Error('Failed to fetch reviews')
  return res.json()
}
export async function deleteReview(id) {
  const res = await fetch(`${BASE}/reviews/${id}`, { method: 'DELETE', headers: adminHeaders() })
  if (!res.ok) throw new Error('Failed to delete review')
  return res.json()
}

// ─── Admin: Customers ─────────────────────────────────────
export async function fetchAllCustomers() {
  const res = await fetch(`${BASE}/customers/admin/all`, { headers: adminHeaders() })
  if (!res.ok) throw new Error('Unauthorized')
  return res.json()
}
export async function deleteCustomer(id) {
  const res = await fetch(`${BASE}/customers/admin/${id}`, { method: 'DELETE', headers: adminHeaders() })
  if (!res.ok) throw new Error('Failed to delete customer')
  return res.json()
}

// ─── Auth (admin) ─────────────────────────────────────────
export async function login(username, password) {
  const res = await fetch(`${BASE}/auth/login`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error || 'Login failed')
  return data
}
export async function verifyToken() {
  const res = await fetch(`${BASE}/auth/verify`, { headers: adminHeaders() })
  return res.ok
}

// ─── Admin: Products ──────────────────────────────────────
export async function fetchAllProducts() {
  const res = await fetch(`${BASE}/products/admin/all`, { headers: adminHeaders() })
  if (!res.ok) throw new Error('Unauthorized')
  return res.json()
}
export async function createProduct(data) {
  const res = await fetch(`${BASE}/products`, { method: 'POST', headers: adminHeaders(), body: JSON.stringify(data) })
  const result = await res.json()
  if (!res.ok) throw new Error(result.error || 'Failed to create product')
  sessionStorage.removeItem(PRODUCTS_CACHE_KEY); return result
}
export async function updateProduct(id, data) {
  const res = await fetch(`${BASE}/products/${id}`, { method: 'PUT', headers: adminHeaders(), body: JSON.stringify(data) })
  const result = await res.json()
  if (!res.ok) throw new Error(result.error || 'Failed to update product')
  sessionStorage.removeItem(PRODUCTS_CACHE_KEY); return result
}
export async function toggleProduct(id) {
  const res = await fetch(`${BASE}/products/${id}/toggle`, { method: 'PATCH', headers: adminHeaders() })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error || 'Failed to toggle')
  sessionStorage.removeItem(PRODUCTS_CACHE_KEY); return data
}
export async function deleteProduct(id) {
  const res = await fetch(`${BASE}/products/${id}`, { method: 'DELETE', headers: adminHeaders() })
  if (!res.ok) throw new Error('Failed to delete product')
  sessionStorage.removeItem(PRODUCTS_CACHE_KEY); return res.json()
}

// ─── Settings ─────────────────────────────────────────────
export async function fetchSettings() {
  const cached = settingsFromStorage(); if (cached) return cached
  if (!settingsPromise) {
    settingsPromise = fetch(`${BASE}/settings`)
      .then(r => { if (!r.ok) throw new Error('Failed'); return r.json() })
      .then(d => { settingsToStorage(d); return d })
      .catch(e => { settingsPromise = null; throw e })
  }
  return settingsPromise
}
export async function updateSettings(data) {
  const res = await fetch(`${BASE}/settings`, { method: 'PUT', headers: adminHeaders(), body: JSON.stringify(data) })
  const result = await res.json()
  if (!res.ok) throw new Error(result.error || 'Failed to update settings')
  settingsPromise = null; sessionStorage.removeItem(SETTINGS_CACHE_KEY); return result
}