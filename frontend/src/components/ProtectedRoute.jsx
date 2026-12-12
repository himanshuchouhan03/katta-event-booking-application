import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

/** Redirects unauthenticated visitors to login and remembers their destination. */
export default function ProtectedRoute({ children }) {
  const { token } = useAuth()
  const location = useLocation()

  return token ? children : <Navigate to="/login" replace state={{ from: location }} />
}
