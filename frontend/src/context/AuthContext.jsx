import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { loginAccount, registerAccount } from '../api/auth.js'

const AuthContext = createContext(null)

function readStoredSession() {
  const token = localStorage.getItem('token')
  if (token?.startsWith('mock-token-')) {
    localStorage.removeItem('token')
    localStorage.removeItem('refreshToken')
    localStorage.removeItem('user')
    localStorage.removeItem('role')
    return { token: null, refreshToken: null, user: null, role: null }
  }

  const storedUser = localStorage.getItem('user')
  const user = storedUser ? JSON.parse(storedUser) : null
  return {
    token,
    refreshToken: localStorage.getItem('refreshToken'),
    user,
    role: user?.role || localStorage.getItem('role'),
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readStoredSession)

  const login = useCallback(async ({ email, password }) => {
    const response = await loginAccount({ email, password })
    const nextUser = {
      ...response.user,
      name: response.user.username,
      email,
    }
    const nextSession = {
      token: response.access,
      refreshToken: response.refresh,
      user: nextUser,
      role: response.user.role,
    }

    localStorage.setItem('token', nextSession.token)
    localStorage.setItem('refreshToken', nextSession.refreshToken)
    localStorage.setItem('user', JSON.stringify(nextUser))
    localStorage.setItem('role', nextSession.role)
    setSession(nextSession)
    return nextUser
  }, [])

  const register = useCallback(async ({ name, username, email, password }) => {
    await registerAccount({ name, username, email, password })
    return login({ email, password })
  }, [login])

  const logout = useCallback(() => {
    localStorage.removeItem('token')
    localStorage.removeItem('refreshToken')
    localStorage.removeItem('user')
    localStorage.removeItem('role')
    setSession({ token: null, refreshToken: null, user: null, role: null })
  }, [])

  const value = useMemo(() => ({
    ...session,
    login,
    register,
    logout,
  }), [session, login, register, logout])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
