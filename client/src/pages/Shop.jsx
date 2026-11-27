
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, SlidersHorizontal } from 'lucide-react'
import ProductCard from '../components/ProductCard'
import { categories } from '../data/products'
import api from '../utils/api'

export default function Shop() {
  const [params, setParams] = useSearchParams()

  const [query, setQuery] = useState('')
  const [category, setCategory] = useState(
    params.get('category') || 'All objects'
  )
  const [sort, setSort] = useState('newest')

  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    setCategory(params.get('category') || 'All objects')
  }, [params])

  useEffect(() => {
    let cancelled = false

    async function loadProducts() {
      setLoading(true)
      setError('')

      try {
        const response = await api.get('/products', {
          params: {
            ...(category !== 'All objects' ? { category } : {}),
            ...(query.trim() ? { q: query.trim() } : {}),
            sort,
            limit: 50
          }
        })

        if (!cancelled) {
          setProducts(response.data.items || [])
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
            'Unable to load products. Please check your connection.'
          )
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    loadProducts()

    return () => {
      cancelled = true
    }
  }, [category, query, sort])

  function changeCategory(value) {
    setCategory(value)

    if (value === 'All objects') {
      setParams({})
    } else {
      setParams({ category: value })
    }
  }

  return (
    <section className="section-wrap page-section">

      <div className="page-intro">
        <div className="eyebrow">THE COLLECTION</div>
        <h1>Explore the <em>vault.</em></h1>
        <p>
          Find old favourites, future heirlooms and objects with a story.
        </p>
      </div>

      <div className="shop-toolbar">

        <div className="search-field">
          <Search size={18}/>
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search objects, brands, sellers..."
          />
        </div>

        <div className="select-wrap">
          <SlidersHorizontal size={16}/>

          <select
            value={sort}
            onChange={e => setSort(e.target.value)}
          >
            <option value="newest">Newest</option>
            <option value="price-low">Price: low to high</option>
            <option value="price-high">Price: high to low</option>
          </select>
        </div>

      </div>

      <div className="filter-chips">
        {categories.map(item => (
          <button
            key={item}
            className={category === item ? 'chip active' : 'chip'}
            onClick={() => changeCategory(item)}
          >
            {item}
          </button>
        ))}
      </div>

      <div className="results-line">
        {loading ? 'Finding objects...' : `${products.length} objects to discover`}
      </div>

      {error ? (
        <div className="empty-state">
          <p className="error-text">{error}</p>
          <button
            className="button button-primary"
            onClick={() => setCategory(current => current)}
          >
            Retry
          </button>
        </div>
      ) : loading ? (
        <div className="empty-state">
          Loading the collection...
        </div>
      ) : products.length ? (
        <div className="product-grid">
          {products.map((product, index) => (
            <ProductCard
              key={product._id}
              product={product}
              index={index}
            />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <h2>No objects found.</h2>
          <p>Try another search or category.</p>
        </div>
      )}

    </section>
  )
}
