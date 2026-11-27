
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Package, CalendarDays, MapPin,
  RefreshCw, ShoppingBag
} from 'lucide-react'
import api from '../utils/api'

const money = value =>
  `₹${Number(value || 0).toLocaleString('en-IN')}`

export default function MyOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function loadOrders() {
    setLoading(true)
    setError('')

    try {
      const response = await api.get('/orders/mine')
      setOrders(response.data)
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load your orders.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadOrders()
  }, [])

  return (
    <section className="section-wrap page-section my-orders">

      <div className="page-intro">
        <div className="eyebrow">YOUR ACCOUNT</div>
        <h1>My <em>orders.</em></h1>
        <p>Every purchase, gathered in one place.</p>
      </div>

      <div className="my-orders-heading">
        <div>
          <h2>Order history</h2>
          <p>{orders.length} order(s) found</p>
        </div>

        <button
          className="orders-refresh"
          onClick={loadOrders}
          disabled={loading}
        >
          <RefreshCw size={15}/> Refresh
        </button>
      </div>

      {loading ? (
        <div className="seller-loading">
          <RefreshCw size={25} className="spin"/>
          <p>Loading your order history...</p>
        </div>
      ) : error ? (
        <div className="empty-state">
          <p className="error-text">{error}</p>
          <button className="button button-primary" onClick={loadOrders}>
            Try again
          </button>
        </div>
      ) : orders.length === 0 ? (
        <div className="empty-state">
          <ShoppingBag size={40}/>
          <h2>No orders yet</h2>
          <p>Your completed order requests will appear here.</p>
          <Link to="/shop" className="button button-primary">
            Explore products
          </Link>
        </div>
      ) : (
        <div className="my-orders-list">

          {orders.map(order => (
            <article className="my-order-card" key={order._id}>

              <div className="my-order-top">
                <div>
                  <span>ORDER REFERENCE</span>
                  <strong>#{order._id.slice(-8).toUpperCase()}</strong>
                </div>

                <span className={`my-order-status ${order.status}`}>
                  {order.status}
                </span>
              </div>

              <div className="my-order-date">
                <CalendarDays size={15}/>
                {new Date(order.createdAt).toLocaleString('en-IN', {
                  dateStyle: 'medium',
                  timeStyle: 'short'
                })}
              </div>

              <div className="my-order-products">
                {order.items.map((item, index) => (
                  <div
                    className="my-order-product"
                    key={`${item.product}-${index}`}
                  >
                    {item.image ? (
                      <img src={item.image} alt={item.title}/>
                    ) : (
                      <div className="order-image-placeholder">
                        <Package size={25}/>
                      </div>
                    )}

                    <div className="my-order-product-info">
                      <strong>{item.title}</strong>
                      <span>Quantity: {item.quantity}</span>
                      <span>{money(item.unitPrice)} each</span>
                    </div>

                    <strong className="my-order-item-price">
                      {money(item.unitPrice * item.quantity)}
                    </strong>
                  </div>
                ))}
              </div>

              <div className="my-order-address">
                <MapPin size={16}/>
                <div>
                  <strong>Delivery address</strong>
                  <p>
                    {order.shippingAddress?.name}<br/>
                    {order.shippingAddress?.line1},
                    {' '}{order.shippingAddress?.city}<br/>
                    {order.shippingAddress?.postalCode}
                  </p>
                </div>
              </div>

              <div className="my-order-footer">
                <div>
                  <span>Total amount</span>
                  <strong>{money(order.total)}</strong>
                </div>

                <div>
                  <span>Payment status</span>
                  <strong>{order.paymentStatus}</strong>
                </div>
              </div>

            </article>
          ))}

        </div>
      )}

    </section>
  )
}
