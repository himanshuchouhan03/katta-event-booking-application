import { BookingProvider } from './context/BookingContext.jsx'
import Toast from './components/Toast.jsx'
import Navbar from './components/Navbar.jsx'
import AppRoutes from './routes/AppRoutes.jsx'
import { ToastProvider } from './context/ToastContext.jsx'

/** Defines the application shell and route access rules. */
export default function App() {
  return (
    <ToastProvider>
      <BookingProvider>
        <Navbar />
        <AppRoutes />
        <Toast />
      </BookingProvider>
    </ToastProvider>
  )
}
