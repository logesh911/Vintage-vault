
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  ArrowUpRight,
  ArrowRight,
  ShieldCheck,
  MessageCircle,
  Recycle
} from 'lucide-react'
import { Link } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import { categories } from '../data/products'
import api from '../utils/api'

export default function Home() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadProducts() {
      try {
        const response = await api.get('/products?limit=4&sort=newest')
        setProducts(response.data.items || [])
      } catch (error) {
        console.error('Could not load homepage products:', error)
      } finally {
        setLoading(false)
      }
    }

    loadProducts()
  }, [])

  return (
    <div>

      <section className="hero section-wrap">

        <div className="hero-copy">
          <div className="eyebrow">
            <span/> THE ART OF FINDING RARE THINGS
          </div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: .7 }}
          >
            Objects with a past.<br/>
            <em>Stories yet to come.</em>
          </motion.h1>

          <p>
            A considered collection of vintage pieces, rare finds
            and timeless objects — waiting for their next chapter.
          </p>

          <div className="hero-actions">
            <Link to="/shop" className="button button-primary">
              Explore the vault <ArrowUpRight size={17}/>
            </Link>

            <a href="#how-it-works" className="text-link">
              Discover our story <ArrowRight size={16}/>
            </a>
          </div>

          <div className="hero-stats">
            <div><b>Curated</b><span>One-of-a-kind finds</span></div>
            <div><b>Connected</b><span>Collectors & sellers</span></div>
            <div><b>Considered</b><span>Buy with confidence</span></div>
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-image-main">
            <img
              src="https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=1200&q=90"
              alt="Vintage camera"
            />
          </div>

          <div className="hero-note">
            <span>THE VAULT EDIT · NO. 001</span>
            <b>For the love<br/>of the timeless.</b>
            <i>Est. for collectors</i>
          </div>

          <div className="hero-stamp">V<br/>V</div>
        </div>

      </section>

      <section className="ticker">
        <div>
          VINTAGE FINDS <span>✳</span>
          COLLECTIBLE STORIES <span>✳</span>
          SECOND-LIFE OBJECTS <span>✳</span>
          VINTAGE FINDS <span>✳</span>
          COLLECTIBLE STORIES <span>✳</span>
        </div>
      </section>

      <section className="section-wrap section-block" id="categories">

        <div className="section-heading">
          <div>
            <div className="eyebrow">EXPLORE BY INTEREST</div>
            <h2>Find your <em>kind of rare.</em></h2>
          </div>

          <Link className="text-link" to="/shop">
            All categories <ArrowUpRight size={16}/>
          </Link>
        </div>

        <div className="category-grid">
          {categories.slice(1, 6).map((category, index) => (
            <Link
              to={`/shop?category=${encodeURIComponent(category)}`}
              className={`category-tile category-${index}`}
              key={category}
            >
              <span>0{index + 1}</span>
              <b>{category}</b>
              <ArrowUpRight size={18}/>
            </Link>
          ))}
        </div>

      </section>

      <section className="section-wrap section-block">

        <div className="section-heading">
          <div>
            <div className="eyebrow">HANDPICKED FOR YOU</div>
            <h2>Pieces worth <em>keeping.</em></h2>
          </div>

          <Link className="text-link" to="/shop">
            View all objects <ArrowUpRight size={16}/>
          </Link>
        </div>

        {loading ? (
          <div className="empty-state">
            Loading the latest collection...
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
            <h3>No products available yet.</h3>
            <p>New seller listings will appear here.</p>
            <Link to="/shop" className="button button-outline">
              Explore collection
            </Link>
          </div>
        )}

      </section>

      <section className="manifesto section-wrap" id="how-it-works">

        <div className="manifesto-image">
          <img
            src="https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=1000&q=85"
            alt="Curated vintage interior"
          />
        </div>

        <div className="manifesto-copy">
          <div className="eyebrow">MORE THAN A MARKETPLACE</div>

          <h2>Good things deserve <em>a second story.</em></h2>

          <p>
            Vintage Vault brings curious collectors and thoughtful
            sellers together. Discover the details, ask the questions,
            make an offer and find the piece that feels like it was
            always yours.
          </p>

          <div className="promise-list">
            <div>
              <ShieldCheck/>
              <span>
                <b>Buy thoughtfully</b>
                <small>Talk directly with sellers and ask for the details.</small>
              </span>
            </div>

            <div>
              <MessageCircle/>
              <span>
                <b>Make it a conversation</b>
                <small>Negotiate, enquire and discover the story behind each find.</small>
              </span>
            </div>

            <div>
              <Recycle/>
              <span>
                <b>Give objects another life</b>
                <small>Keep well-made things in circulation.</small>
              </span>
            </div>
          </div>

          <Link to="/shop" className="button button-outline">
            Start exploring <ArrowUpRight size={17}/>
          </Link>
        </div>

      </section>

    </div>
  )
}
