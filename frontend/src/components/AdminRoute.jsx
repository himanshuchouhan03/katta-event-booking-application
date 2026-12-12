import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

/** Restricts nested content to authenticated admin users. */
export default function AdminRoute({ children }) {
  const { token, role } = useAuth()

  if (!token) return <Navigate to="/login" replace />
  return role === 'admin' ? children : <Navigate to="/" replace />
}
