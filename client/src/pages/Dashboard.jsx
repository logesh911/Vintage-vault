import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Package, MessageCircle, TrendingUp, Plus,
  Search, RefreshCw, Pencil, Trash2, X,
  Upload, ShoppingBag, CalendarDays, IndianRupee,
  Eye, ImagePlus, CheckCircle2, AlertCircle
} from 'lucide-react'

import { Link } from 'react-router-dom'
import api from '../utils/api'

const emptyForm = {
  title: '',
  category: 'Cameras',
  price: '',
  description: '',
  condition: 'Good',
  year: '',
  brand: '',
  authenticityNotes: '',
  city: '',
  state: ''
}

const categories = [
  'Cameras',
  'Watches',
  'Music',
  'Home & Decor',
  'Art & Antiques',
  'Electronics',
  'Furniture',
  'Collectibles',
  'Other'
]

const conditions = [
  'New',
  'Excellent',
  'Very good',
  'Good',
  'Fair',
  'For parts'
]

const money = value =>
  `₹${Number(value || 0).toLocaleString('en-IN')}`

const formatDate = date =>
  new Date(date).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  })

export default function Dashboard() {
  const user = JSON.parse(localStorage.getItem('vv-user') || 'null')

  const fileRef = useRef(null)

  const [activeTab, setActiveTab] = useState('listings')
  const [products, setProducts] = useState([])
  const [orders, setOrders] = useState([])

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [isDragging, setIsDragging] = useState(false)

  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)

  const [form, setForm] = useState(emptyForm)
  const [imageItems, setImageItems] = useState([])

  const [search, setSearch] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const [deletingId, setDeletingId] = useState(null)

  // ====================================
  // LOAD SELLER DATA
  // ====================================

  const loadDashboard = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const [productResponse, orderResponse] = await Promise.all([
        api.get('/products/mine'),
        api.get('/orders/seller')
      ])

      setProducts(
        Array.isArray(productResponse.data)
          ? productResponse.data
          : productResponse.data.items || []
      )

      setOrders(
        Array.isArray(orderResponse.data)
          ? orderResponse.data
          : orderResponse.data.orders || []
      )

    } catch (err) {
      console.error('Dashboard loading error:', err)

      setError(
        err.response?.data?.message ||
        'Unable to load seller dashboard.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadDashboard()
  }, [loadDashboard])

  // ====================================
  // DASHBOARD STATISTICS
  // ====================================

  const activeListings = products.filter(
    product => product.status === 'active'
  ).length

  const salesThisMonth = useMemo(() => {
    const now = new Date()

    return orders
      .filter(order => {
        const date = new Date(order.createdAt)

        return (
          date.getMonth() === now.getMonth() &&
          date.getFullYear() === now.getFullYear() &&
          order.status !== 'cancelled'
        )
      })
      .reduce((total, order) => {
        return total + Number(order.total || 0)
      }, 0)
  }, [orders])

  const filteredProducts = products.filter(product =>
    `${product.title} ${product.category}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  // ====================================
  // IMAGE MANAGEMENT
  // ====================================

  function clearImagePreviews() {
    imageItems.forEach(item => {
      if (item.file) {
        URL.revokeObjectURL(item.url)
      }
    })
  }

  function handleImageFiles(files) {
    const selectedFiles = Array.from(files || [])

    if (!selectedFiles.length) return

    const validFiles = []

    for (const file of selectedFiles) {
      if (
        !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)
      ) {
        setError('Only JPG, PNG and WEBP images are allowed.')
        return
      }

      if (file.size > 5 * 1024 * 1024) {
        setError('Each image must be below 5 MB.')
        return
      }

      validFiles.push(file)
    }

    if (imageItems.length + validFiles.length > 3) {
      setError('You can upload a maximum of 3 images per product.')
      return
    }

    const newItems = validFiles.map(file => ({
      file,
      url: URL.createObjectURL(file)
    }))

    setImageItems(current => [...current, ...newItems])
    setError('')
  }

  function selectImages(e) {
    handleImageFiles(e.target.files)
    e.target.value = ''
  }

  function handleDragOver(e) {
    e.preventDefault()
    setIsDragging(true)
  }

  function handleDragLeave(e) {
    e.preventDefault()
    setIsDragging(false)
  }

  function handleDrop(e) {
    e.preventDefault()
    setIsDragging(false)
    handleImageFiles(e.dataTransfer.files)
  }

  function removeImage(index) {
    setImageItems(current => {
      const selected = current[index]

      if (selected?.file) {
        URL.revokeObjectURL(selected.url)
      }

      return current.filter((_, i) => i !== index)
    })
  }

  // ====================================
  // ADD PRODUCT
  // ====================================

  function openAddForm() {
    clearImagePreviews()

    setEditingId(null)
    setForm({ ...emptyForm })
    setImageItems([])
    setError('')
    setNotice('')
    setModalOpen(true)
  }

  // ====================================
  // EDIT PRODUCT
  // ====================================

  function openEditForm(product) {
    clearImagePreviews()

    setEditingId(product._id)

    setForm({
      title: product.title || '',
      category: product.category || 'Cameras',
      price: product.price || '',
      description: product.description || '',
      condition: product.condition || 'Good',
      year: product.year || '',
      brand: product.brand || '',
      authenticityNotes: product.authenticityNotes || '',
      city: product.location?.city || '',
      state: product.location?.state || ''
    })

    setImageItems(
      (product.images || []).map(image => ({
        url: image.url,
        file: null
      }))
    )

    setError('')
    setNotice('')
    setModalOpen(true)
  }

  // ====================================
  // SAVE PRODUCT
  // ====================================

  async function saveProduct(e) {
    e.preventDefault()

    setError('')
    setNotice('')

    if (imageItems.length === 0) {
      setError('Please upload at least one product image.')
      return
    }

    if (Number(form.price) <= 0) {
      setError('Please enter a valid product price.')
      return
    }

    setSaving(true)

    try {
      // Upload only newly selected images
      const newFiles = imageItems.filter(item => item.file)

      let uploadedImages = []

      if (newFiles.length > 0) {
        const uploadData = new FormData()

        newFiles.forEach(item => {
          uploadData.append('images', item.file)
        })

        const uploadResponse = await api.post(
          '/products/upload-images',
          uploadData
        )

        uploadedImages = uploadResponse.data.images || []

        if (uploadedImages.length !== newFiles.length) {
          throw new Error('Some images could not be uploaded.')
        }
      }

      let uploadIndex = 0

      const images = imageItems.map(item => {
        if (item.file) {
          return uploadedImages[uploadIndex++]
        }

        return {
          url: item.url,
          publicId: ''
        }
      })

      const payload = {
        title: form.title.trim(),
        category: form.category,
        price: Number(form.price),
        description: form.description.trim(),
        condition: form.condition,
        year: form.year || 'Unknown',
        brand: form.brand.trim(),
        authenticityNotes: form.authenticityNotes.trim(),
        location: {
          city: form.city.trim(),
          state: form.state.trim(),
          country: 'India'
        },
        images
      }

      if (editingId) {
        await api.patch(`/products/${editingId}`, payload)
        setNotice('Product updated successfully.')
      } else {
        await api.post('/products', payload)
        setNotice('Product added successfully.')
      }

      clearImagePreviews()
      setImageItems([])
      setModalOpen(false)
      setEditingId(null)

      await loadDashboard()

    } catch (err) {
      console.error('Product save error:', err)

      setError(
        err.response?.data?.message ||
        err.message ||
        'Could not save product.'
      )
    } finally {
      setSaving(false)
    }
  }

  // ====================================
  // DELETE PRODUCT
  // ====================================

  async function deleteProduct(id) {
    const confirmed = window.confirm(
      'Are you sure you want to remove this product listing?'
    )

    if (!confirmed) return

    setDeletingId(id)
    setError('')
    setNotice('')

    try {
      await api.delete(`/products/${id}`)

      setNotice('Product listing removed successfully.')

      await loadDashboard()

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to remove product.'
      )
    } finally {
      setDeletingId(null)
    }
  }

  function closeModal() {
    clearImagePreviews()
    setImageItems([])
    setModalOpen(false)
    setEditingId(null)
    setError('')
  }

  // ====================================
  // DASHBOARD UI
  // ====================================

  return (
    <section className="section-wrap page-section seller-dashboard">

      {/* HEADER */}

      <div className="seller-dashboard-header">

        <div>
          <div className="eyebrow">YOUR SPACE</div>

          <h1>
            Seller <em>studio.</em>
          </h1>

          <p>
            Welcome{user?.name ? `, ${user.name}` : ''}.
            {' '}Manage your collection and orders in one place.
          </p>
        </div>

        <button
          className="button button-primary"
          onClick={openAddForm}
        >
          <Plus size={18}/>
          Add new product
        </button>

      </div>

      {/* NOTIFICATIONS */}

      {notice && (
        <div className="dashboard-notice">
          <CheckCircle2 size={17}/>
          {notice}
          <button onClick={() => setNotice('')}>
            <X size={15}/>
          </button>
        </div>
      )}

      {error && !modalOpen && (
        <div className="dashboard-error">
          <AlertCircle size={17}/>
          {error}
          <button onClick={() => setError('')}>
            <X size={15}/>
          </button>
        </div>
      )}

      {/* STATISTICS */}

      <div className="dashboard-stats">

        <div className="dashboard-stat-card">
          <div className="stat-icon"><Package/></div>
          <div>
            <span>Active listings</span>
            <strong>{activeListings}</strong>
          </div>
        </div>

        <div className="dashboard-stat-card">
          <div className="stat-icon"><ShoppingBag/></div>
          <div>
            <span>Orders received</span>
            <strong>{orders.length}</strong>
          </div>
        </div>

        <div className="dashboard-stat-card">
          <div className="stat-icon"><IndianRupee/></div>
          <div>
            <span>Sales this month</span>
            <strong>{money(salesThisMonth)}</strong>
          </div>
        </div>

       <Link to="/messages" className="dashboard-stat-card messages-stat-card">
  <div className="stat-icon">
    <MessageCircle />
  </div>

  <div className="stat-info">
    <span>Unread messages</span>
    <strong>View messages →</strong>
  </div>
</Link>

      </div>

      {/* TABS */}

      <div className="seller-dashboard-tabs">

        <div className="seller-tabs">
          <button
            className={activeTab === 'listings' ? 'active' : ''}
            onClick={() => setActiveTab('listings')}
          >
            My listings ({products.length})
          </button>

          <button
            className={activeTab === 'orders' ? 'active' : ''}
            onClick={() => setActiveTab('orders')}
          >
            Orders ({orders.length})
          </button>
        </div>

        <button
          className="dashboard-refresh"
          onClick={loadDashboard}
          disabled={loading}
        >
          <RefreshCw size={15} className={loading ? 'spin' : ''}/>
          Refresh
        </button>

      </div>

      {/* MY LISTINGS */}

      {activeTab === 'listings' && (

        <div className="seller-collection">

          <div className="seller-collection-heading">

            <div>
              <h2>Your collection</h2>
              <p>Manage products you have listed for sale.</p>
            </div>

            <div className="seller-search">
              <Search size={16}/>
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search your products..."
              />
            </div>

          </div>

          {loading ? (
            <div className="seller-empty">
              <RefreshCw className="spin" size={25}/>
              <p>Loading your collection...</p>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="seller-empty">
              <Package size={38}/>
              <h3>
                {search ? 'No matching products' : 'Your collection is empty'}
              </h3>
              <p>
                {search
                  ? 'Try another product name or category.'
                  : 'Start your seller journey by adding your first product.'}
              </p>

              {!search && (
                <button
                  className="button button-primary"
                  onClick={openAddForm}
                >
                  <Plus size={17}/> Add your first product
                </button>
              )}
            </div>
          ) : (

            <div className="seller-listing-grid">

              {filteredProducts.map(product => (

                <article className="seller-listing-card" key={product._id}>

                  <div className="seller-listing-image">

                    {product.images?.[0]?.url ? (
                      <img
                        src={product.images[0].url}
                        alt={product.title}
                      />
                    ) : (
                      <div className="seller-no-image">
                        <ImagePlus size={35}/>
                      </div>
                    )}

                    <span className={`listing-status ${product.status}`}>
                      {product.status}
                    </span>

                    {product.images?.length > 1 && (
                      <span className="listing-image-count">
                        <ImagePlus size={12}/>
                        {product.images.length}
                      </span>
                    )}

                  </div>

                  <div className="seller-listing-info">

                    <div className="seller-product-category">
                      {product.category} · {product.condition}
                    </div>

                    <h3>{product.title}</h3>

                    <strong className="seller-product-price">
                      {money(product.price)}
                    </strong>

                    <div className="seller-listing-meta">
                      <span>
                        <Eye size={13}/> {product.views || 0} views
                      </span>
                      <span>
                        {formatDate(product.createdAt)}
                      </span>
                    </div>

                    <div className="seller-listing-actions">

                      <button
                        className="button button-outline"
                        onClick={() => openEditForm(product)}
                      >
                        <Pencil size={15}/> Edit
                      </button>

                      <button
                        className="seller-delete-button"
                        onClick={() => deleteProduct(product._id)}
                        disabled={deletingId === product._id}
                      >
                        {deletingId === product._id
                          ? <RefreshCw size={15} className="spin"/>
                          : <Trash2 size={15}/>}
                        Delete
                      </button>

                    </div>

                  </div>

                </article>

              ))}

            </div>

          )}

        </div>

      )}

      {/* SELLER ORDERS */}

      {activeTab === 'orders' && (

        <div className="seller-orders-section">

          <div className="seller-collection-heading">
            <div>
              <h2>Customer orders</h2>
              <p>Orders containing products listed by you.</p>
            </div>
          </div>

          {loading ? (
            <div className="seller-empty">
              Loading orders...
            </div>
          ) : orders.length === 0 ? (
            <div className="seller-empty">
              <ShoppingBag size={38}/>
              <h3>No orders received yet.</h3>
              <p>Customer purchases will appear here.</p>
            </div>
          ) : (

            <div className="seller-orders-list">

              {orders.map(order => (

                <article className="seller-order-card" key={order._id}>

                  <div className="seller-order-header">

                    <div>
                      <span>ORDER REFERENCE</span>
                      <strong>
                        #{order._id.slice(-8).toUpperCase()}
                      </strong>
                    </div>

                    <span className={`my-order-status ${order.status}`}>
                      {order.status}
                    </span>

                  </div>

                  <div className="seller-order-customer">
                    <div>
                      <span>Customer</span>
                      <strong>
                        {order.buyer?.name || 'Customer'}
                      </strong>
                      <small>{order.buyer?.email || ''}</small>
                    </div>

                    <div>
                      <span>Order date</span>
                      <strong>{formatDate(order.createdAt)}</strong>
                    </div>
                  </div>

                  <div className="seller-order-items">

                    {order.items.map((item, index) => (

                      <div
                        className="seller-order-item"
                        key={`${item.product}-${index}`}
                      >

                        {item.image && (
                          <img src={item.image} alt={item.title}/>
                        )}

                        <div>
                          <strong>{item.title}</strong>
                          <span>Quantity: {item.quantity}</span>
                        </div>

                        <b>
                          {money(item.unitPrice * item.quantity)}
                        </b>

                      </div>

                    ))}

                  </div>

                  <div className="seller-order-footer">
                    <span>Order total</span>
                    <strong>{money(order.total)}</strong>
                  </div>

                </article>

              ))}

            </div>

          )}

        </div>

      )}

      {/* ADD / EDIT PRODUCT MODAL */}

      {modalOpen && (

        <div
          className="seller-modal-overlay"
          onMouseDown={e => {
            if (e.target === e.currentTarget && !saving) {
              closeModal()
            }
          }}
        >

          <div className="seller-product-modal">

            <div className="seller-modal-header">

              <div>
                <div className="eyebrow">
                  SELLER STUDIO
                </div>

                <h2>
                  {editingId ? 'Edit your' : 'Add a new'}{' '}
                  <em>product.</em>
                </h2>

                <p>
                  Give your object the details it deserves.
                </p>
              </div>

              <button
                className="seller-modal-close"
                onClick={closeModal}
                disabled={saving}
              >
                <X size={20}/>
              </button>

            </div>

            <form onSubmit={saveProduct}>

              {/* IMAGE UPLOAD */}

              <div className="seller-image-upload-section">

                <div className="seller-image-heading">
                  <strong>Product images</strong>
                  <span>{imageItems.length}/3 images</span>
                </div>

                {imageItems.length < 3 && (

                  <div
                    className={`seller-upload-area ${isDragging ? 'dragging' : ''}`}
                    onClick={() => fileRef.current?.click()}
                    onDragOver={handleDragOver}
                    onDragEnter={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    role="button"
                    tabIndex={0}
                    onKeyDown={e => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        fileRef.current?.click()
                      }
                    }}
                  >

                    <input
                      ref={fileRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      multiple
                      onChange={selectImages}
                      hidden
                    />

                    <div className="upload-placeholder">
                      <div className="upload-icon">
                        <Upload size={27}/>
                      </div>

                      <strong>
                        {isDragging
                          ? 'Drop your images here'
                          : 'Drag & drop product images'}
                      </strong>

                      <span>or click to browse files</span>

                      <small>
                        JPG, PNG, WEBP · Maximum 5 MB each
                      </small>
                    </div>

                  </div>

                )}

                {imageItems.length > 0 && (

                  <div className="seller-image-preview-grid">

                    {imageItems.map((item, index) => (

                      <div
                        className="seller-image-preview"
                        key={item.url}
                      >

                        <img
                          src={item.url}
                          alt={`Product image ${index + 1}`}
                        />

                        {index === 0 && (
                          <span className="main-image-label">
                            Main image
                          </span>
                        )}

                        <button
                          type="button"
                          className="remove-preview-image"
                          onClick={() => removeImage(index)}
                          aria-label={`Remove image ${index + 1}`}
                        >
                          <X size={15}/>
                        </button>

                      </div>

                    ))}

                  </div>

                )}

                {imageItems.length < 3 && (
                  <p className="upload-help">
                    You can add {3 - imageItems.length} more image(s).
                  </p>
                )}

              </div>

              {/* PRODUCT DETAILS */}

              <div className="seller-form-grid">

                <label className="seller-form-wide">
                  Product name *
                  <input
                    required
                    maxLength={140}
                    value={form.title}
                    onChange={e =>
                      setForm({ ...form, title: e.target.value })
                    }
                    placeholder="e.g. Vintage Canon Film Camera"
                  />
                </label>

                <label>
                  Category *
                  <select
                    required
                    value={form.category}
                    onChange={e =>
                      setForm({ ...form, category: e.target.value })
                    }
                  >
                    {categories.map(category => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Price (₹) *
                  <input
                    type="number"
                    min="1"
                    required
                    value={form.price}
                    onChange={e =>
                      setForm({ ...form, price: e.target.value })
                    }
                    placeholder="8500"
                  />
                </label>

                <label>
                  Condition *
                  <select
                    required
                    value={form.condition}
                    onChange={e =>
                      setForm({ ...form, condition: e.target.value })
                    }
                  >
                    {conditions.map(condition => (
                      <option key={condition} value={condition}>
                        {condition}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Brand
                  <input
                    value={form.brand}
                    onChange={e =>
                      setForm({ ...form, brand: e.target.value })
                    }
                    placeholder="Brand name"
                  />
                </label>

                <label>
                  Year
                  <input
                    value={form.year}
                    onChange={e =>
                      setForm({ ...form, year: e.target.value })
                    }
                    placeholder="e.g. 1995"
                  />
                </label>

                <label>
                  City
                  <input
                    value={form.city}
                    onChange={e =>
                      setForm({ ...form, city: e.target.value })
                    }
                    placeholder="Tiruppur"
                  />
                </label>

                <label>
                  State
                  <input
                    value={form.state}
                    onChange={e =>
                      setForm({ ...form, state: e.target.value })
                    }
                    placeholder="Tamil Nadu"
                  />
                </label>

                <label className="seller-form-wide">
                  Product description *
                  <textarea
                    required
                    maxLength={5000}
                    rows={4}
                    value={form.description}
                    onChange={e =>
                      setForm({ ...form, description: e.target.value })
                    }
                    placeholder="Describe the product, its history and features..."
                  />
                </label>

                <label className="seller-form-wide">
                  Authenticity notes (optional)
                  <textarea
                    rows={2}
                    value={form.authenticityNotes}
                    onChange={e =>
                      setForm({
                        ...form,
                        authenticityNotes: e.target.value
                      })
                    }
                    placeholder="Mention certificates, original parts or other details..."
                  />
                </label>

              </div>

              {error && (
                <div className="auth-error">
                  <AlertCircle size={16}/>
                  {error}
                </div>
              )}

              <div className="seller-modal-actions">

                <button
                  type="button"
                  className="button button-outline"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="button button-primary"
                  disabled={saving}
                >
                  {saving
                    ? 'Saving product...'
                    : editingId
                      ? 'Update product'
                      : 'Publish product'}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </section>
  )
}
