import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { Moon, Sun, ShoppingBag, Search, Menu, Gem } from 'lucide-react'
import { useTheme } from '../context/ThemeContext'
import { useCart } from '../context/CartContext'
import { useEffect, useState } from 'react'

export default function Layout({ children }) {
  const { theme, toggleTheme } = useTheme()
  const { count } = useCart()
  const [menuOpen, setMenuOpen] = useState(false)
  const [isLoggedIn, setIsLoggedIn] = useState(() => Boolean(localStorage.getItem('vv-token')))
  const location = useLocation()
  const navigate = useNavigate()

  // Re-check authentication whenever the route changes (including after login).
  useEffect(() => {
    setIsLoggedIn(Boolean(localStorage.getItem('vv-token')))
  }, [location.pathname])

  // Keep the header in sync if authentication changes in another browser tab.
  useEffect(() => {
    const syncAuth = () => setIsLoggedIn(Boolean(localStorage.getItem('vv-token')))
    window.addEventListener('storage', syncAuth)
    return () => window.removeEventListener('storage', syncAuth)
  }, [])

  function handleLogout() {
    localStorage.removeItem('vv-token')
    localStorage.removeItem('vv-user')
    setIsLoggedIn(false)
    setMenuOpen(false)
    navigate('/')
  }

  return <div className="app-shell">
    <div className="announcement">THE COLLECTOR'S MARKETPLACE <span>✦</span> FIND SOMETHING TIMELESS</div>
    <header className="site-header">
      <Link to="/" className="brand"><span className="brand-mark"><Gem size={20}/></span><span>VINTAGE <b>VAULT</b><small>EVERY OBJECT HAS A STORY</small></span></Link>
      <button className="mobile-menu icon-button" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu"><Menu/></button>
      <nav className={menuOpen ? 'nav-links open' : 'nav-links'}>
        <NavLink to="/shop">Explore</NavLink><a href="/#categories">Categories</a><a href="/#how-it-works">How it works</a>
      </nav>
      <div className="header-actions">
        <Link className="icon-button" to="/shop" aria-label="Search"><Search/></Link>
        <button className="icon-button" onClick={toggleTheme} aria-label="Toggle theme">{theme === 'dark' ? <Sun/> : <Moon/>}</button>
        <Link className="cart-link" to="/cart"><ShoppingBag size={18}/> <span>Bag</span><i>{count}</i></Link>
        {isLoggedIn ? <>
          <Link className="header-login" to="/dashboard">My Account</Link>
          <button className="header-login" type="button" onClick={handleLogout}>Logout</button>
        </> : <Link className="header-login" to="/login">Sign in</Link>}
      </div>
    </header>
    <main>{children}</main>
    <footer className="footer"><div className="footer-brand">VINTAGE <b>VAULT</b></div><p>Good things deserve a second story.</p><div className="footer-bottom"><span>© 2026 Vintage Vault</span><span>Made for curious collectors.</span></div></footer>
  </div>
}
