
import { Link, NavLink, useNavigate } from 'react-router-dom'
import {
  Moon, Sun, ShoppingBag, Search,
  Menu, Gem, ClipboardList, LogOut
} from 'lucide-react'
import { useTheme } from '../context/ThemeContext'
import { useCart } from '../context/CartContext'
import { useState } from 'react'

export default function Layout({ children }) {
  const { theme, toggleTheme } = useTheme()
  const { count } = useCart()
  const navigate = useNavigate()

  const [menuOpen, setMenuOpen] = useState(false)

  const [user, setUser] = useState(() =>
    JSON.parse(localStorage.getItem('vv-user') || 'null')
  )

  function handleLogout() {
    localStorage.removeItem('vv-token')
    localStorage.removeItem('vv-user')

    setUser(null)
    setMenuOpen(false)

    navigate('/')
  }

  return (
    <div className="app-shell">

      <div className="announcement">
        THE COLLECTOR'S MARKETPLACE
        <span>✦</span>
        FIND SOMETHING TIMELESS
      </div>

      <header className="site-header">

        <Link to="/" className="brand">
          <span className="brand-mark"><Gem size={20}/></span>
          <span>
            VINTAGE <b>VAULT</b>
            <small>EVERY OBJECT HAS A STORY</small>
          </span>
        </Link>

        <button
          className="mobile-menu icon-button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          <Menu/>
        </button>

        <nav className={menuOpen ? 'nav-links open' : 'nav-links'}>
          <NavLink to="/shop">Explore</NavLink>
          <a href="/#categories">Categories</a>
          <a href="/#how-it-works">How it works</a>
        </nav>

        <div className="header-actions">

          <Link className="icon-button" to="/shop" aria-label="Search">
            <Search/>
          </Link>

          <button
            className="icon-button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun/> : <Moon/>}
          </button>

          {user && (
            <Link className="my-orders-header" to="/my-orders">
              <ClipboardList size={17}/>
              <span>My Orders</span>
            </Link>
          )}

          <Link className="cart-link" to="/cart">
            <ShoppingBag size={18}/>
            <span>Bag</span>
            <i>{count}</i>
          </Link>

          <Link
            className="header-login"
            to={user ? '/dashboard' : '/login'}
          >
            {user ? 'My Account' : 'Sign in'}
          </Link>

          {user && (
            <button
              className="logout-button"
              onClick={handleLogout}
              title="Logout from your account"
            >
              <LogOut size={16}/>
              <span>Logout</span>
            </button>
          )}

        </div>
      </header>

      <main>{children}</main>

      <footer className="footer">
        <div className="footer-brand">
          VINTAGE <b>VAULT</b>
        </div>

        <p>Good things deserve a second story.</p>

        <div className="footer-bottom">
          <span>© 2026 Vintage Vault</span>
          <span>Made for curious collectors.</span>
        </div>
      </footer>

    </div>
  )
}
