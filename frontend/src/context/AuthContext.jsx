import { createContext, useContext, useMemo, useState } from 'react'

const AuthContext = createContext(null)

/** Provides mock authentication state and persists it between page visits. */
export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('token'))
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user')
    return savedUser ? JSON.parse(savedUser) : null
  })
  const [role, setRole] = useState(() => localStorage.getItem('role'))

  const login = ({ name, email }) => {
    const nextRole = email.trim().toLowerCase() === 'admin@kata.dev' ? 'admin' : 'user'
    const nextUser = { name: name || email.split('@')[0], email }
    const nextToken = `mock-token-${Date.now()}`

    localStorage.setItem('token', nextToken)
    localStorage.setItem('user', JSON.stringify(nextUser))
    localStorage.setItem('role', nextRole)
    setToken(nextToken)
    setUser(nextUser)
    setRole(nextRole)
  }

  const register = ({ name, email }) => {
    const nextUser = { name, email }
    const nextToken = `mock-token-${Date.now()}`

    localStorage.setItem('token', nextToken)
    localStorage.setItem('user', JSON.stringify(nextUser))
    localStorage.setItem('role', 'user')
    setToken(nextToken)
    setUser(nextUser)
    setRole('user')
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    localStorage.removeItem('role')
    setToken(null)
    setUser(null)
    setRole(null)
  }

  const value = useMemo(() => ({ token, user, role, login, register, logout }), [token, user, role])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

/** Reads the current authentication context. */
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
