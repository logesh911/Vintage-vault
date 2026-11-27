
import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  ArrowLeft, Heart, MapPin, MessageCircle,
  ShieldCheck, ShoppingBag
} from 'lucide-react'

import { useCart } from '../context/CartContext'
import { normalizeProduct } from '../utils/product'
import api from '../utils/api'

export default function ProductDetail() {
  const { id } = useParams()
  const { addToCart } = useCart()

  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const [added, setAdded] = useState(false)

  useEffect(() => {
    let cancelled = false

    async function loadProduct() {
      setLoading(true)
      setError('')

      try {
        const response = await api.get(`/products/${id}`)

        if (!cancelled) {
          setProduct(normalizeProduct(response.data))
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message || 'Product not found.'
          )
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    loadProduct()

    return () => {
      cancelled = true
    }
  }, [id])

  if (loading) {
    return (
      <section className="section-wrap page-section">
        <div className="empty-state">Loading product details...</div>
      </section>
    )
  }

  if (error || !product) {
    return (
      <section className="section-wrap page-section">
        <h2>{error || 'Object not found'}</h2>
        <Link to="/shop">Back to the collection</Link>
      </section>
    )
  }

  return (
    <section className="section-wrap page-section">

      <Link to="/shop" className="back-link">
        <ArrowLeft size={16}/> Back to collection
      </Link>

      <div className="detail-layout">

        <div className="detail-image">
          <img src={product.image} alt={product.name}/>
          {product.tag && (
            <span className="product-tag">{product.tag}</span>
          )}
        </div>

        <div className="detail-copy">

          <div className="eyebrow">
            {product.category} · {product.year}
          </div>

          <h1>{product.name}</h1>

          <div className="detail-price">
            ₹{product.price.toLocaleString('en-IN')}
          </div>

          <p className="detail-description">
            {product.description}
          </p>

          <div className="spec-list">
            <div>
              <span>Condition</span>
              <b>{product.condition}</b>
            </div>

            <div>
              <span>Era / year</span>
              <b>{product.year}</b>
            </div>

            <div>
              <span>Location</span>
              <b>{product.location}</b>
            </div>
          </div>

          <div className="seller-card">
            <div className="seller-avatar">
              {product.seller.slice(0, 1)}
            </div>

            <div>
              <b>{product.seller}</b>
              <small>Collector & independent seller</small>
            </div>

            <ShieldCheck className="seller-check"/>
          </div>

          <div className="detail-actions">

            <button
              className="button button-primary"
              onClick={() => {
                addToCart(product)
                setAdded(true)
              }}
            >
              <ShoppingBag size={17}/>
              {added ? 'Add another' : 'Add to bag'}
            </button>

            <button
              className="button button-outline"
              onClick={() => setSaved(!saved)}
            >
              <Heart
                size={17}
                fill={saved ? 'currentColor' : 'none'}
              />
              {saved ? 'Saved' : 'Wishlist'}
            </button>

          </div>

          <p className="small-muted">
            {added ? 'Product successfully added to your bag.' : ''}
          </p>

          <Link to="/messages" className="button button-quiet">
            <MessageCircle size={17}/>
            Message seller / make an offer
          </Link>

          <p className="detail-location">
            <MapPin size={15}/> Listed in {product.location}
          </p>

          <div className="seller-note">
            Have a question about condition, provenance or delivery?
            Contact the seller before placing an order.
          </div>

        </div>

      </div>

    </section>
  )
}
