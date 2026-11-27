
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Heart, ArrowUpRight } from 'lucide-react'
import { useState } from 'react'
import { normalizeProduct } from '../utils/product'

export default function ProductCard({ product, index = 0 }) {
  const [saved, setSaved] = useState(false)

  const item = normalizeProduct(product)

  return (
    <motion.article
      className="product-card"
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: .45, delay: index * .06 }}
    >

      <div className="product-image-wrap">

        <Link to={`/product/${item._id}`}>
          <img src={item.image} alt={item.name}/>
        </Link>

        {item.tag && (
          <span className="product-tag">{item.tag}</span>
        )}

        <button
          className={`save-button ${saved ? 'saved' : ''}`}
          onClick={() => setSaved(!saved)}
          aria-label="Save product"
        >
          <Heart
            size={17}
            fill={saved ? 'currentColor' : 'none'}
          />
        </button>

      </div>

      <div className="product-info">

        <div className="product-meta">
          <span>{item.category}</span>
          <span>{item.condition}</span>
        </div>

        <Link
          to={`/product/${item._id}`}
          className="product-name"
        >
          {item.name}
        </Link>

        <div className="product-bottom">
          <strong>
            ₹{item.price.toLocaleString('en-IN')}
          </strong>

          <Link
            to={`/product/${item._id}`}
            className="round-arrow"
            aria-label="View product"
          >
            <ArrowUpRight size={17}/>
          </Link>
        </div>

        <div className="seller-line">
          {item.seller}
          <span> · {item.location}</span>
        </div>

      </div>
    </motion.article>
  )
}
