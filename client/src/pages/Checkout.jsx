
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import {
  CheckCircle2,
  Package,
  MapPin,
  Phone,
  CalendarDays,
  ArrowRight
} from 'lucide-react'

export default function Checkout() {
  const { items, total } = useCart()

  const [submitted, setSubmitted] = useState(false)
  const [order, setOrder] = useState(null)

  const [form, setForm] = useState({
    name: '',
    phone: '',
    address: '',
    city: '',
    postalCode: '',
    notes: ''
  })

  const update = e => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const formatPrice = amount =>
    `₹${amount.toLocaleString('en-IN')}`

  function placeOrder(e) {
    e.preventDefault()

    const newOrder = {
      orderId: `VV-${Date.now().toString().slice(-8)}`,
      date: new Date().toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short'
      }),
      customer: { ...form },
      items: items.map(item => ({ ...item })),
      subtotal: total,
      shipping: 0,
      total: total,
      status: 'Request Received'
    }

    setOrder(newOrder)
    setSubmitted(true)

    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (!items.length && !submitted) {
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

  // ORDER CONFIRMATION PAGE
  if (submitted && order) {
    return (
      <section className="section-wrap page-section order-confirmation">

        <div className="order-success">
          <div className="success-icon">
            <CheckCircle2 size={38} />
          </div>

          <div className="eyebrow">VINTAGE VAULT</div>

          <h1>Thank you for <em>your order!</em></h1>

          <p>
            Your order request has been successfully received.
            Here are your order details.
          </p>

          <div className="order-reference">
            <span>ORDER REFERENCE</span>
            <strong>{order.orderId}</strong>
            <span>{order.date}</span>
          </div>
        </div>

        <div className="order-details-layout">

          <div className="order-main">

            <div className="order-detail-card">
              <div className="order-card-heading">
                <Package size={20} />
                <h2>Order items</h2>
              </div>

              {order.items.map(item => (
                <div className="order-product" key={item._id}>
                  <img
                    src={item.image}
                    alt={item.name}
                  />

                  <div className="order-product-info">
                    <strong>{item.name}</strong>
                    <span>{item.condition}</span>
                    <span>Quantity: {item.quantity}</span>
                  </div>

                  <strong className="order-product-price">
                    {formatPrice(item.price * item.quantity)}
                  </strong>
                </div>
              ))}
            </div>

            <div className="order-detail-card">
              <div className="order-card-heading">
                <MapPin size={20} />
                <h2>Delivery information</h2>
              </div>

              <div className="delivery-information">
                <strong>{order.customer.name}</strong>

                <p>{order.customer.address}</p>
                <p>
                  {order.customer.city} - {order.customer.postalCode}
                </p>

                <div className="delivery-phone">
                  <Phone size={15} />
                  {order.customer.phone}
                </div>

                {order.customer.notes && (
                  <p>
                    <strong>Note:</strong> {order.customer.notes}
                  </p>
                )}
              </div>
            </div>

            <div className="order-detail-card order-status-card">
              <div className="order-card-heading">
                <CalendarDays size={20} />
                <h2>Order status</h2>
              </div>

              <div className="order-status">
                <span className="status-dot"></span>
                <div>
                  <strong>{order.status}</strong>
                  <p>Your demo order request has been recorded on this page.</p>
                </div>
              </div>
            </div>

          </div>

          <aside className="order-detail-card order-price-card">
            <div className="eyebrow">PAYMENT SUMMARY</div>

            <h2>Order summary</h2>

            <div className="order-price-row">
              <span>Subtotal</span>
              <strong>{formatPrice(order.subtotal)}</strong>
            </div>

            <div className="order-price-row">
              <span>Shipping</span>
              <strong>Free</strong>
            </div>

            <div className="order-final-total">
              <span>Total amount</span>
              <strong>{formatPrice(order.total)}</strong>
            </div>

            <p className="small-muted">
              No payment has been collected. This is a demo order
              confirmation and is not yet saved in the database.
            </p>

            <Link to="/shop" className="button button-primary full-button">
              Continue shopping <ArrowRight size={17} />
            </Link>
          </aside>

        </div>
      </section>
    )
  }

  // CHECKOUT FORM
  return (
    <section className="section-wrap page-section">

      <div className="page-intro">
        <div className="eyebrow">THE NEXT CHAPTER</div>
        <h1>Delivery <em>details.</em></h1>
        <p>Complete your details to place your order.</p>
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
          <b>{formatPrice(total)}</b>
        </div>

        <button className="button button-primary" type="submit">
          Place demo order request
        </button>

        <p className="small-muted">
          No payment is collected in this starter version.
        </p>

      </form>
    </section>
  )
}
