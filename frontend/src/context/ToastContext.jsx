import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'

const ToastContext = createContext(null)

/** Provides one app-wide success or error notification at a time. */
export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null)
  const timeoutRef = useRef(null)

  const dismissToast = useCallback(() => {
    window.clearTimeout(timeoutRef.current)
    setToast(null)
  }, [])

  const showToast = useCallback((message, type = 'success') => {
    window.clearTimeout(timeoutRef.current)
    setToast({ id: Date.now(), message, type })
    timeoutRef.current = window.setTimeout(() => setToast(null), 4000)
  }, [])

  useEffect(() => () => window.clearTimeout(timeoutRef.current), [])

  const value = useMemo(() => ({ toast, showToast, dismissToast }), [toast, showToast, dismissToast])
  return <ToastContext.Provider value={value}>{children}</ToastContext.Provider>
}

/** Reads the app-wide toast state and actions. */
export function useToast() {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider')
  }
  return context
}
