
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom'
import {
  Moon, Sun, ShoppingBag, Search,
  Menu, Gem, ClipboardList, LogOut
} from 'lucide-react'
import { useTheme } from '../context/ThemeContext'
import { useCart } from '../context/CartContext'
import { useState, useEffect } from 'react'

export default function Layout({ children }) {
  const { theme, toggleTheme } = useTheme()
  const { count } = useCart()

  const navigate = useNavigate()
  const location = useLocation()

  const [menuOpen, setMenuOpen] = useState(false)
  const [user, setUser] = useState(null)

const [accountName, setAccountName] = useState('');
useEffect(() => {
  const loadAccountName = () => {
    try {
      const user = JSON.parse(localStorage.getItem('vv-user') || '{}');
      setAccountName(user.name || user.fullName || user.username || '');
    } catch {
      setAccountName('');
    }
  };

  loadAccountName();

  window.addEventListener('auth-change', loadAccountName);

  return () => {
    window.removeEventListener('auth-change', loadAccountName);
  };
}, []);


  // Refresh login state whenever the page changes
  useEffect(() => {
    function updateUser() {
      try {
        const savedUser = localStorage.getItem('vv-user')
        const token = localStorage.getItem('vv-token')

        setUser(savedUser && token ? JSON.parse(savedUser) : null)
      } catch {
        setUser(null)
      }
    }

    updateUser()

    window.addEventListener('storage', updateUser)
    window.addEventListener('auth-change', updateUser)

    return () => {
      window.removeEventListener('storage', updateUser)
      window.removeEventListener('auth-change', updateUser)
    }
  }, [location.pathname])

  function handleLogout() {
    localStorage.removeItem('vv-token')
    localStorage.removeItem('vv-user')

    setUser(null)
    setMenuOpen(false)

    window.dispatchEvent(new Event('auth-change'))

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

          <Link className="icon-button" to="/shop">
            <Search/>
          </Link>

          <button
            className="icon-button"
            onClick={toggleTheme}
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



{accountName && (
  <div className="navbar-account-name">
    <span className="account-user-icon">👤</span>
    <span>{accountName}</span>
  </div>
)}

          {user && (
            <button
              className="logout-button"
              onClick={handleLogout}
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
