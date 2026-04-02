import { createContext, useContext, useState, useEffect } from 'react'
import { verifyToken } from '../api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem('kira_token'))
  const [isVerified, setIsVerified] = useState(false)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    if (token) {
      verifyToken().then(valid => {
        if (!valid) {
          localStorage.removeItem('kira_token')
          setToken(null)
        }
        setIsVerified(valid)
        setChecking(false)
      })
    } else {
      setChecking(false)
    }
  }, [token])

  function saveToken(t) {
    localStorage.setItem('kira_token', t)
    setToken(t)
    setIsVerified(true)
  }

  function logout() {
    localStorage.removeItem('kira_token')
    setToken(null)
    setIsVerified(false)
  }

  return (
    <AuthContext.Provider value={{ token, isVerified, checking, saveToken, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
