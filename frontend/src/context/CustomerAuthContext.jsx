import { createContext, useContext, useState, useEffect } from 'react'

const STORAGE_KEY = 'kira_customer_token'
const CustomerAuthContext = createContext(null)

export function CustomerAuthProvider({ children }) {
  const [customer, setCustomer] = useState(null)
  const [token, setToken]       = useState(() => localStorage.getItem(STORAGE_KEY))
  const [checking, setChecking] = useState(true)

  const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

  useEffect(() => {
    if (!token) { setChecking(false); return }
    fetch(`${BASE}/customers/me`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(r => r.ok ? r.json() : null)
      .then(data => { if (data) setCustomer(data); else logout() })
      .catch(() => logout())
      .finally(() => setChecking(false))
  }, [token])

  function saveSession(tok, customerData) {
    localStorage.setItem(STORAGE_KEY, tok)
    setToken(tok)
    setCustomer(customerData)
  }

  // Update local customer state after profile edit
  function updateCustomer(data) {
    setCustomer(prev => ({ ...prev, ...data }))
  }

  function logout() {
    localStorage.removeItem(STORAGE_KEY)
    setToken(null)
    setCustomer(null)
  }

  return (
    <CustomerAuthContext.Provider value={{ customer, token, checking, saveSession, updateCustomer, logout }}>
      {children}
    </CustomerAuthContext.Provider>
  )
}

export function useCustomerAuth() {
  return useContext(CustomerAuthContext)
}