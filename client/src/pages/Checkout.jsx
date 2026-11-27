
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CheckCircle2, Package } from 'lucide-react'
import { useCart } from '../context/CartContext'
import api from '../utils/api'

export default function Checkout() {
  const { items, total, clearCart } = useCart()
  const navigate = useNavigate()

  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    name: '',
    phone: '',
    address: '',
    city: '',
    postalCode: '',
    notes: ''
  })

  const update = e => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    })
  }

  const price = amount =>
    `₹${Number(amount).toLocaleString('en-IN')}`

  async function placeOrder(e) {
    e.preventDefault()
    setError('')

    if (!localStorage.getItem('vv-token')) {
      navigate('/login')
      return
    }

    setLoading(true)

    try {
      const payload = {
        items: items.map(item => ({
          product: item._id,
          quantity: item.quantity
        })),

        shippingAddress: {
          name: form.name,
          phone: form.phone,
          line1: form.address,
          city: form.city,
          postalCode: form.postalCode,
          country: 'India'
        },

        paymentMethod: 'later'
      }

      const response = await api.post('/orders', payload)

      setOrder(response.data.order)

      // Clear only after successful database order creation
      clearCart()

      window.scrollTo({ top: 0, behavior: 'smooth' })

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to place order. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  if (order) {
    return (
      <section className="section-wrap page-section">

        <div className="empty-state order-success">
          <CheckCircle2 size={55} color="#599d6a"/>

          <h1>Order placed <em>successfully!</em></h1>

          <p>Your order has been saved to your account.</p>

          <h3>Order ID: {order._id}</h3>

          <h2>{price(order.total)}</h2>

          <div className="order-confirmation-actions">
            <Link to="/my-orders" className="button button-primary">
              <Package size={17}/> View my orders
            </Link>

            <Link to="/shop" className="button button-outline">
              Continue shopping
            </Link>
          </div>
        </div>

      </section>
    )
  }

  if (!items.length) {
    return (
      <section className="section-wrap page-section">
        <div className="empty-state">
          <h2>Your bag is empty.</h2>
          <Link to="/shop" className="button button-primary">
            Explore products
          </Link>
        </div>
      </section>
    )
  }

  return (
    <section className="section-wrap page-section">

      <div className="page-intro">
        <div className="eyebrow">THE NEXT CHAPTER</div>
        <h1>Delivery <em>details.</em></h1>
        <p>Complete your information to place your order.</p>
      </div>

      <form className="checkout-form" onSubmit={placeOrder}>

        <div className="form-grid">

          {[
            ['name', 'Full name'],
            ['phone', 'Phone number'],
            ['city', 'City'],
            ['postalCode', 'PIN code']
          ].map(([name, label]) => (
            <label key={name}>
              {label}
              <input
                required
                name={name}
                value={form[name]}
                onChange={update}
              />
            </label>
          ))}

          <label className="wide-field">
            Delivery address
            <textarea
              required
              name="address"
              value={form.address}
              onChange={update}
            />
          </label>

          <label className="wide-field">
            Note to seller (optional)
            <textarea
              name="notes"
              value={form.notes}
              onChange={update}
            />
          </label>

        </div>

        <div className="checkout-total">
          <span>Order total</span>
          <b>{price(total)}</b>
        </div>

        {error && <p className="error-text">{error}</p>}

        <button
          className="button button-primary"
          type="submit"
          disabled={loading}
        >
          {loading ? 'Placing order...' : 'Place order'}
        </button>

        <p className="small-muted">
          Payment is not collected in this version.
        </p>

      </form>
    </section>
  )
}
