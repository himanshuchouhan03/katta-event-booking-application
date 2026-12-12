import { Route, Routes } from 'react-router-dom'
import AdminRoute from '../components/AdminRoute.jsx'
import ProtectedRoute from '../components/ProtectedRoute.jsx'
import AdminPage from '../pages/AdminPage.jsx'
import BookingsPage from '../pages/BookingsPage.jsx'
import HomePage from '../pages/HomePage.jsx'
import LoginPage from '../pages/LoginPage.jsx'
import NotFoundPage from '../pages/NotFoundPage.jsx'
import RegisterPage from '../pages/RegisterPage.jsx'

/** Maps application URLs to public, authenticated, and admin-only pages. */
export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/bookings" element={<ProtectedRoute><BookingsPage /></ProtectedRoute>} />
      <Route path="/admin" element={<AdminRoute><AdminPage /></AdminRoute>} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
