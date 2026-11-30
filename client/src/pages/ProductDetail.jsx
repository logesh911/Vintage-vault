
import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'

import {
  ArrowLeft,
  ArrowRight,
  Heart,
  MapPin,
  MessageCircle,
  ShieldCheck,
  ShoppingBag,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon
} from 'lucide-react'

import { useCart } from '../context/CartContext'
import api from '../utils/api'

export default function ProductDetail() {
  const { id } = useParams()
  const { addToCart } = useCart()

  const [product, setProduct] = useState(null)
  const [selectedImage, setSelectedImage] = useState(0)

  const [saved, setSaved] = useState(false)
  const [added, setAdded] = useState(false)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Get logged-in user safely
  let currentUser = {}

  try {
    currentUser = JSON.parse(
      localStorage.getItem('vv-user') || '{}'
    )
  } catch {
    currentUser = {}
  }

  // LOAD PRODUCT FROM MONGODB
  useEffect(() => {
    let cancelled = false

    async function loadProduct() {
      setLoading(true)
      setError('')
      setSelectedImage(0)
      setAdded(false)

      try {
        const response = await api.get(`/products/${id}`)

        if (!cancelled) {
          setProduct(response.data)
        }
      } catch (err) {
        console.error('Product loading error:', err)

        if (!cancelled) {
          setError(
            err.response?.data?.message ||
            'Unable to load this product.'
          )
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    loadProduct()

    return () => {
      cancelled = true
    }
  }, [id])

  // CHECK WHETHER PRODUCT BELONGS TO LOGGED-IN USER
  const currentUserId = currentUser._id || currentUser.id

  const sellerId =
    product?.seller?._id || product?.seller

  const isOwnProduct =
    Boolean(currentUserId && sellerId) &&
    String(currentUserId) === String(sellerId)

  // PRODUCT IMAGE GALLERY
  const images = product
    ? (
        product.images?.length
          ? product.images.map(image =>
              typeof image === 'string' ? image : image.url
            ).filter(Boolean)
          : product.image
            ? [product.image]
            : []
      )
    : []

  const currentImage = images[selectedImage]

  function previousImage() {
    setSelectedImage(current =>
      (current - 1 + images.length) % images.length
    )
  }

  function nextImage() {
    setSelectedImage(current =>
      (current + 1) % images.length
    )
  }

  // ADD TO CART
  function handleAddToCart() {
    if (isOwnProduct || product.status !== 'active') return

    addToCart({
      ...product,
      _id: product._id,
      name: product.title || product.name,
      image: images[0] || ''
    })

    setAdded(true)
  }

  // LOADING
  if (loading) {
    return (
      <section className="section-wrap page-section">
        <div className="product-detail-loading">
          <div className="product-loading-spinner" />
          <p>Opening the vault...</p>
        </div>
      </section>
    )
  }

  // ERROR
  if (error || !product) {
    return (
      <section className="section-wrap page-section">
        <div className="empty-state">
          <ImageIcon size={40} />
          <h2>{error || 'Object not found'}</h2>

          <Link to="/shop" className="button button-primary">
            <ArrowLeft size={16} />
            Back to collection
          </Link>
        </div>
      </section>
    )
  }

  // PRODUCT INFORMATION
  const sellerName =
    typeof product.seller === 'object'
      ? product.seller?.name || 'Independent seller'
      : 'Independent seller'

  const location = [
    product.location?.city,
    product.location?.state,
    product.location?.country
  ].filter(Boolean).join(', ') || 'Location not specified'

  const productName = product.title || product.name

  const price = Number(product.price || 0)

  return (
    <section className="section-wrap page-section product-detail-page">

      {/* BACK BUTTON */}

      <Link to="/shop" className="back-link">
        <ArrowLeft size={16} />
        Back to collection
      </Link>

      <div className="detail-layout">

        {/* IMAGE GALLERY */}

        <div className="product-gallery">

          <div className="product-gallery-main">

            {currentImage ? (
              <img
                key={currentImage}
                src={currentImage}
                alt={productName}
              />
            ) : (
              <div className="product-gallery-placeholder">
                <ImageIcon size={55} />
                <span>No product image available</span>
              </div>
            )}

            {images.length > 1 && (
              <>
                <button
                  type="button"
                  className="gallery-arrow gallery-previous"
                  onClick={previousImage}
                  aria-label="Previous image"
                >
                  <ChevronLeft size={23} />
                </button>

                <button
                  type="button"
                  className="gallery-arrow gallery-next"
                  onClick={nextImage}
                  aria-label="Next image"
                >
                  <ChevronRight size={23} />
                </button>
              </>
            )}

            <span className="gallery-image-counter">
              {images.length
                ? `${selectedImage + 1} / ${images.length}`
                : '0 / 0'}
            </span>

          </div>

          {/* IMAGE THUMBNAILS */}

          {images.length > 1 && (
            <div className="product-gallery-thumbnails">

              {images.map((image, index) => (
                <button
                  type="button"
                  key={`${image}-${index}`}
                  className={
                    selectedImage === index
                      ? 'gallery-thumbnail active'
                      : 'gallery-thumbnail'
                  }
                  onClick={() => setSelectedImage(index)}
                  aria-label={`View product image ${index + 1}`}
                >
                  <img
                    src={image}
                    alt={`${productName} view ${index + 1}`}
                  />

                  {index === 0 && (
                    <span>Main</span>
                  )}
                </button>
              ))}

            </div>
          )}

        </div>

        {/* PRODUCT DETAILS */}

        <div className="detail-copy">

          <div className="eyebrow">
            {product.category}
            {' · '}
            {product.year || 'Vintage collection'}
          </div>

          <h1>{productName}</h1>

          <div className="detail-price">
            ₹{price.toLocaleString('en-IN')}
          </div>

          <p className="detail-description">
            {product.description}
          </p>

          {/* SPECIFICATIONS */}

          <div className="spec-list">

            <div>
              <span>Condition</span>
              <b>{product.condition || 'Not specified'}</b>
            </div>

            <div>
              <span>Year</span>
              <b>{product.year || 'Unknown'}</b>
            </div>

            <div>
              <span>Brand</span>
              <b>{product.brand || 'Not specified'}</b>
            </div>

            <div>
              <span>Location</span>
              <b>{location}</b>
            </div>

          </div>

          {/* AUTHENTICITY */}

          {product.authenticityNotes && (
            <div className="product-authenticity">
              <ShieldCheck size={19} />

              <div>
                <strong>Seller's authenticity notes</strong>
                <p>{product.authenticityNotes}</p>
              </div>
            </div>
          )}

          {/* SELLER DETAILS */}

          <div className="seller-card">

            <div className="seller-avatar">
              {sellerName.slice(0, 1).toUpperCase()}
            </div>

            <div>
              <b>{sellerName}</b>
              <small>Independent seller</small>
            </div>

            <ShieldCheck className="seller-check" />

          </div>

          {/* OWN PRODUCT MESSAGE */}

          {isOwnProduct ? (
            <div className="seller-note">
              This is your own listing. Buyers can add this product
              to their bag, wishlist and contact you.
              You cannot purchase or save your own product.
            </div>
          ) : (
            <>
              {/* ADD TO BAG AND WISHLIST */}

              <div className="detail-actions">

                <button
                  type="button"
                  className="button button-primary"
                  onClick={handleAddToCart}
                  disabled={product.status !== 'active'}
                >
                  <ShoppingBag size={17} />

                  {product.status !== 'active'
                    ? 'Unavailable'
                    : added
                      ? 'Add another'
                      : 'Add to bag'}
                </button>

                <button
                  type="button"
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

              {/* ADDED MESSAGE */}

              {added && (
                <div className="product-added-message">
                  <ShoppingBag size={16} />
                  Product successfully added to your bag.

                  <Link to="/cart">
                    View bag <ArrowRight size={14} />
                  </Link>
                </div>
              )}

              {/* MESSAGE SELLER */}

              <Link
                to={`/messages?productId=${product._id}`}
                className="button button-quiet"
              >
                <MessageCircle size={17} />
                Message seller
              </Link>

            </>
          )}

          {/* LOCATION */}

          <p className="detail-location">
            <MapPin size={15} />
            Listed in {location}
          </p>

          <div className="seller-note">
            Have a question about condition, provenance or delivery?
            Contact the seller before placing an order. Vintage age
            and authenticity details should be verified with the seller.
          </div>

        </div>

      </div>

    </section>
  )
}
