import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

const navLinkClass = ({ isActive }) =>
  `transition-colors hover:text-text ${isActive ? 'text-text' : 'text-muted'}`

/** Sticky site navigation with responsive links and an account dropdown. */
export default function Navbar() {
  const { token, user, role, logout } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const navigate = useNavigate()

  const signOut = () => {
    logout()
    setProfileOpen(false)
    setMenuOpen(false)
    navigate('/')
  }

  return (
    <header className="sticky top-0 z-50 border-b border-border/80 bg-bg/90 backdrop-blur-xl">
      <nav className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 sm:px-8" aria-label="Main navigation">
        <Link to="/" className="flex items-center gap-3 text-lg font-extrabold tracking-tight text-text" onClick={() => setMenuOpen(false)}>
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary text-xl font-black text-white shadow-glow" aria-hidden="true">K</span>
          <span>Kata<span className="text-primary">.</span></span>
        </Link>

        <button
          type="button"
          className="grid h-10 w-10 place-items-center rounded-lg border border-border text-text md:hidden"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span className="text-xl" aria-hidden="true">{menuOpen ? '×' : '☰'}</span>
        </button>

        <div className={`${menuOpen ? 'absolute left-0 right-0 top-[75px] flex border-b border-border bg-bg px-5 py-5 shadow-xl' : 'hidden'} flex-col gap-5 md:static md:flex md:flex-row md:items-center md:border-0 md:bg-transparent md:p-0 md:shadow-none`}>
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:gap-8">
            <NavLink to="/" className={navLinkClass} onClick={() => setMenuOpen(false)}>Explore</NavLink>
            {token && <NavLink to="/bookings" className={navLinkClass} onClick={() => setMenuOpen(false)}>My Bookings</NavLink>}
          </div>
          <div className="flex flex-col gap-3 border-t border-border pt-4 md:flex-row md:items-center md:border-0 md:pt-0">
            {token ? (
              <div className="relative">
                <button
                  type="button"
                  className="flex w-full items-center gap-3 rounded-xl px-2 py-1 text-left md:w-auto"
                  aria-expanded={profileOpen}
                  aria-haspopup="menu"
                  onClick={() => setProfileOpen((open) => !open)}
                >
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary/20 font-bold text-primary">
                    {(user?.name || 'K').slice(0, 1).toUpperCase()}
                  </span>
                  <span className="min-w-0 flex-1 text-sm font-medium text-text md:hidden">{user?.name || 'Your account'}</span>
                  <span className="hidden text-sm font-medium text-text md:inline">{user?.name || 'Your account'}</span>
                  <span className="text-xs text-muted" aria-hidden="true">⌄</span>
                </button>
                {profileOpen && (
                  <div className="mt-2 overflow-hidden rounded-xl border border-border bg-surface p-1 shadow-xl md:absolute md:right-0 md:top-full md:mt-3 md:w-52">
                    <div className="border-b border-border px-3 py-2">
                      <p className="truncate text-sm font-semibold text-text">{user?.name}</p>
                      <p className="truncate text-xs text-muted">{user?.email}</p>
                    </div>
                    <Link to="/bookings" role="menuitem" className="block rounded-lg px-3 py-2 text-sm text-muted hover:bg-white/5 hover:text-text" onClick={() => { setProfileOpen(false); setMenuOpen(false) }}>My Bookings</Link>
                    {role === 'admin' && <Link to="/admin" role="menuitem" className="block rounded-lg px-3 py-2 text-sm text-muted hover:bg-white/5 hover:text-text" onClick={() => { setProfileOpen(false); setMenuOpen(false) }}>Admin</Link>}
                    <button type="button" role="menuitem" className="w-full rounded-lg px-3 py-2 text-left text-sm text-danger hover:bg-white/5" onClick={signOut}>Logout</button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link to="/login" className="rounded-lg px-4 py-2 text-center text-sm font-semibold text-muted transition hover:text-text" onClick={() => setMenuOpen(false)}>Log in</Link>
                <Link to="/register" className="rounded-lg bg-primary px-4 py-2 text-center text-sm font-bold text-white transition hover:bg-primary/90" onClick={() => setMenuOpen(false)}>Get started</Link>
              </>
            )}
          </div>
        </div>
      </nav>
    </header>
  )
}
