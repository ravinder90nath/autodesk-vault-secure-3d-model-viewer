import { createContext, useContext, useState, useEffect } from 'react'
import { authApi } from '../utils/api'

const AuthCtx = createContext(null)

export function AuthProvider({ children }) {
  const [user,  setUser]  = useState(null)
  const [ready, setReady] = useState(false)

  // Restore session on mount
  useEffect(() => {
    const token = localStorage.getItem('vault_token')
    if (token) {
      authApi.me()
        .then(data => setUser(data.user))
        .catch(() => localStorage.removeItem('vault_token'))
        .finally(() => setReady(true))
    } else {
      setReady(true)
    }
  }, [])

  const login = async (username, password) => {
    const data = await authApi.login(username, password)
    localStorage.setItem('vault_token', data.token)
    setUser(data.user)
    return data.user
  }

  const logout = () => {
    localStorage.removeItem('vault_token')
    setUser(null)
  }

  return (
    <AuthCtx.Provider value={{ user, ready, login, logout }}>
      {children}
    </AuthCtx.Provider>
  )
}

export function useAuth() {
  return useContext(AuthCtx)
}
