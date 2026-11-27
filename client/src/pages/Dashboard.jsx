
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Package, ShoppingBag, IndianRupee, MessageCircle,
  Plus, Pencil, Trash2, X, Upload, Search,
  RefreshCw, Eye, Clock, CheckCircle2, Truck
} from 'lucide-react'
import api from '../utils/api'

const categories = [
  'Cameras', 'Watches', 'Music', 'Home & Decor',
  'Art & Antiques', 'Electronics', 'Fashion', 'Collectibles', 'Other'
]

const conditions = ['New', 'Excellent', 'Very good', 'Good', 'Fair', 'For parts']

const emptyForm = {
  title: '',
  category: 'Cameras',
  price: '',
  description: '',
  condition: 'Excellent',
  year: '',
  brand: ''
}

const money = value =>
  `₹${Number(value || 0).toLocaleString('en-IN')}`

const imageOf = product =>
  product.images?.[0]?.url || product.image || ''

export default function Dashboard() {
  const user = JSON.parse(localStorage.getItem('vv-user') || 'null')
  const fileRef = useRef(null)

  const [products, setProducts] = useState([])
  const [orders, setOrders] = useState([])
  const [unread, setUnread] = useState(0)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [search, setSearch] = useState('')
  const [activeTab, setActiveTab] = useState('listings')

  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState('')

  async function loadDashboard() {
    setLoading(true)
    setError('')

    try {
      const [productResponse, orderResponse, messageResponse] =
        await Promise.all([
          api.get('/products/mine'),
          api.get('/orders/seller'),
          api.get('/messages/unread-count')
        ])

      setProducts(productResponse.data)
      setOrders(orderResponse.data)
      setUnread(messageResponse.data.count)
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load dashboard. Please sign in again and check your API server.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDashboard()
  }, [])

  const activeProducts = products.filter(p => p.status === 'active')

  const monthOrders = useMemo(() => {
    const now = new Date()
    return orders.filter(order => {
      const date = new Date(order.createdAt)
      return date.getMonth() === now.getMonth() &&
        date.getFullYear() === now.getFullYear() &&
        order.status !== 'cancelled'
    })
  }, [orders])

  const monthlySales = monthOrders.reduce(
    (sum, order) => sum + order.items.reduce(
      (itemSum, item) => itemSum + item.unitPrice * item.quantity, 0
    ), 0
  )

  const filteredProducts = products.filter(product =>
    `${product.title} ${product.category}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  function openAddForm() {
    setEditingId(null)
    setForm(emptyForm)
    setImageFile(null)
    setImagePreview('')
    setError('')
    setModalOpen(true)
  }

  function openEditForm(product) {
    setEditingId(product._id)
    setForm({
      title: product.title,
      category: product.category,
      price: product.price,
      description: product.description,
      condition: product.condition,
      year: product.year || '',
      brand: product.brand || ''
    })
    setImageFile(null)
    setImagePreview(imageOf(product))
    setError('')
    setModalOpen(true)
  }

  function selectImage(e) {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file.')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Image size must be below 5 MB.')
      return
    }

    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
    setError('')
  }

  async function saveProduct(e) {
    e.preventDefault()
    setSaving(true)
    setError('')
    setNotice('')

    try {
      let imageUrl = imagePreview

      if (imageFile) {
        const uploadData = new FormData()
        uploadData.append('image', imageFile)

        const uploadResponse = await api.post(
          '/products/upload-image',
          uploadData
        )

        imageUrl = uploadResponse.data.url
      }

      if (!imageUrl) {
        throw new Error('Please upload a product image.')
      }

      const payload = {
        ...form,
        price: Number(form.price),
        images: [{ url: imageUrl }]
      }

      if (editingId) {
        await api.patch(`/products/${editingId}`, payload)
        setNotice('Product updated successfully.')
      } else {
        await api.post('/products', payload)
        setNotice('Product added successfully.')
      }

      setModalOpen(false)
      setImageFile(null)
      await loadDashboard()
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        'Could not save product.'
      )
    } finally {
      setSaving(false)
    }
  }

  async function deleteProduct(id) {
    const confirmed = window.confirm(
      'Are you sure you want to remove this product listing?'
    )

    if (!confirmed) return

    try {
      await api.delete(`/products/${id}`)
      setNotice('Product listing removed.')
      await loadDashboard()
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete product.')
    }
  }

  const stats = [
    {
      label: 'Active listings',
      value: activeProducts.length,
      icon: Package
    },
    {
      label: 'Orders received',
      value: orders.length,
      icon: ShoppingBag
    },
    {
      label: 'Sales this month',
      value: money(monthlySales),
      icon: IndianRupee
    },
    {
      label: 'Unread messages',
      value: unread,
      icon: MessageCircle
    }
  ]

  return (
    <section className="section-wrap page-section seller-dashboard">

      <div className="seller-welcome">
        <div>
          <div className="eyebrow">YOUR SPACE</div>
          <h1>Seller <em>studio.</em></h1>
          <p>
            Welcome{user?.name ? `, ${user.name}` : ''}.
            Manage your collection and orders in one place.
          </p>
        </div>

        <button
          className="button button-primary"
          onClick={openAddForm}
        >
          <Plus size={17} /> Add new product
        </button>
      </div>

      {error && !modalOpen && (
        <div className="seller-alert seller-error">{error}</div>
      )}

      {notice && (
        <div className="seller-alert seller-success">{notice}</div>
      )}

      <div className="seller-stats">
        {stats.map(({ label, value, icon: Icon }) => (
          <div className="seller-stat-card" key={label}>
            <div className="seller-stat-icon"><Icon size={21}/></div>
            <div>
              <span>{label}</span>
              <strong>{value}</strong>
            </div>
          </div>
        ))}
      </div>

      <div className="seller-toolbar">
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

        <button className="seller-refresh" onClick={loadDashboard}>
          <RefreshCw size={15}/> Refresh
        </button>
      </div>

      {loading ? (
        <div className="seller-loading">
          <RefreshCw className="spin" size={25}/>
          <p>Loading your seller studio...</p>
        </div>
      ) : activeTab === 'listings' ? (
        <div className="seller-listings-section">

          <div className="seller-listing-heading">
            <div>
              <h2>Your collection</h2>
              <p>Manage products you have listed for sale.</p>
            </div>

            <label className="seller-search">
              <Search size={16}/>
              <input
                placeholder="Search your products..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </label>
          </div>

          {!filteredProducts.length ? (
            <div className="seller-empty">
              <Package size={38}/>
              <h3>No products found</h3>
              <p>Add your first vintage product to start selling.</p>
              <button className="button button-primary" onClick={openAddForm}>
                <Plus size={16}/> Add a product
              </button>
            </div>
          ) : (
            <div className="seller-product-grid">
              {filteredProducts.map(product => (
                <article className="seller-product-card" key={product._id}>
                  <div className="seller-product-image">
                    {imageOf(product) ? (
                      <img src={imageOf(product)} alt={product.title}/>
                    ) : (
                      <Package size={35}/>
                    )}

                    <span className={`listing-status ${product.status}`}>
                      {product.status}
                    </span>
                  </div>

                  <div className="seller-product-content">
                    <span className="seller-product-category">
                      {product.category}
                    </span>

                    <h3>{product.title}</h3>
                    <strong>{money(product.price)}</strong>

                    <div className="seller-product-actions">
                      <button onClick={() => openEditForm(product)}>
                        <Pencil size={14}/> Edit
                      </button>

                      <button
                        className="delete-action"
                        onClick={() => deleteProduct(product._id)}
                      >
                        <Trash2 size={14}/> Delete
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="seller-listings-section">
          <div className="seller-listing-heading">
            <div>
              <h2>Customer orders</h2>
              <p>Orders containing products sold by you.</p>
            </div>
          </div>

          {!orders.length ? (
            <div className="seller-empty">
              <ShoppingBag size={38}/>
              <h3>No orders yet</h3>
              <p>Your customer orders will appear here.</p>
            </div>
          ) : (
            <div className="seller-orders">
              {orders.map(order => (
                <article className="seller-order-card" key={order._id}>
                  <div className="seller-order-top">
                    <div>
                      <span>ORDER ID</span>
                      <strong>#{order._id.slice(-8).toUpperCase()}</strong>
                    </div>
                    <span className={`order-badge ${order.status}`}>
                      {order.status}
                    </span>
                  </div>

                  <div className="seller-order-customer">
                    <strong>{order.buyer?.name || 'Customer'}</strong>
                    <span>{order.shippingAddress?.phone}</span>
                    <span>
                      {new Date(order.createdAt).toLocaleDateString('en-IN')}
                    </span>
                  </div>

                  <div className="seller-order-items">
                    {order.items.map((item, index) => (
                      <div key={`${item.product}-${index}`}>
                        <span>{item.title} × {item.quantity}</span>
                        <strong>{money(item.unitPrice * item.quantity)}</strong>
                      </div>
                    ))}
                  </div>

                  <div className="seller-order-total">
                    <span>Order status: {order.status}</span>
                    <strong>
                      {money(order.items.reduce(
                        (sum, item) => sum + item.unitPrice * item.quantity, 0
                      ))}
                    </strong>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="seller-bottom-links">
        <Link to="/messages">
          <MessageCircle size={17}/> Open messages
        </Link>
        <Link to="/shop">
          <Eye size={17}/> View marketplace
        </Link>
      </div>

      {modalOpen && (
        <div className="seller-modal-overlay">
          <div className="seller-modal">

            <div className="seller-modal-heading">
              <div>
                <div className="eyebrow">
                  {editingId ? 'UPDATE COLLECTION' : 'NEW LISTING'}
                </div>
                <h2>{editingId ? 'Edit product' : 'Add a product'}</h2>
              </div>

              <button
                className="seller-modal-close"
                onClick={() => setModalOpen(false)}
                type="button"
              >
                <X size={21}/>
              </button>
            </div>

            <form onSubmit={saveProduct}>
              <label className="seller-upload-area">
                {imagePreview ? (
                  <img src={imagePreview} alt="Product preview"/>
                ) : (
                  <>
                    <Upload size={30}/>
                    <strong>Upload product image</strong>
                    <span>PNG, JPG or WEBP · Maximum 5 MB</span>
                  </>
                )}

                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  onChange={selectImage}
                />
              </label>

              <div className="seller-form-grid">

                <label className="seller-full-field">
                  Product name
                  <input
                    required
                    maxLength={140}
                    value={form.title}
                    onChange={e => setForm({
                      ...form, title: e.target.value
                    })}
                    placeholder="e.g. Vintage film camera"
                  />
                </label>

                <label>
                  Category
                  <select
                    value={form.category}
                    onChange={e => setForm({
                      ...form, category: e.target.value
                    })}
                  >
                    {categories.map(category => (
                      <option key={category}>{category}</option>
                    ))}
                  </select>
                </label>

                <label>
                  Price (₹)
                  <input
                    type="number"
                    min="0"
                    required
                    value={form.price}
                    onChange={e => setForm({
                      ...form, price: e.target.value
                    })}
                    placeholder="Enter price"
                  />
                </label>

                <label>
                  Condition
                  <select
                    value={form.condition}
                    onChange={e => setForm({
                      ...form, condition: e.target.value
                    })}
                  >
                    {conditions.map(condition => (
                      <option key={condition}>{condition}</option>
                    ))}
                  </select>
                </label>

                <label>
                  Year
                  <input
                    value={form.year}
                    onChange={e => setForm({
                      ...form, year: e.target.value
                    })}
                    placeholder="e.g. 1985"
                  />
                </label>

                <label className="seller-full-field">
                  Brand
                  <input
                    value={form.brand}
                    onChange={e => setForm({
                      ...form, brand: e.target.value
                    })}
                    placeholder="Brand name (optional)"
                  />
                </label>

                <label className="seller-full-field">
                  Product description
                  <textarea
                    required
                    maxLength={5000}
                    rows={5}
                    value={form.description}
                    onChange={e => setForm({
                      ...form, description: e.target.value
                    })}
                    placeholder="Describe your product, history and details..."
                  />
                </label>

              </div>

              {error && (
                <div className="seller-alert seller-error">{error}</div>
              )}

              <div className="seller-form-actions">
                <button
                  type="button"
                  className="button button-outline"
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="button button-primary"
                  disabled={saving}
                >
                  {saving
                    ? 'Saving...'
                    : editingId ? 'Update product' : 'Publish product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </section>
  )
}
