import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Heart, ArrowUpRight } from 'lucide-react'
import { useState } from 'react'
export default function ProductCard({ product, index = 0 }) {
  const [saved, setSaved] = useState(false)
  return <motion.article className="product-card" initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: .45, delay: index * .06 }}>
    <div className="product-image-wrap"><Link to={`/product/${product._id}`}><img src={product.image} alt={product.name}/></Link><span className="product-tag">{product.tag}</span><button className={`save-button ${saved ? 'saved' : ''}`} onClick={() => setSaved(!saved)} aria-label="Save product"><Heart size={17} fill={saved ? 'currentColor' : 'none'}/></button></div>
    <div className="product-info"><div className="product-meta"><span>{product.category}</span><span>{product.condition}</span></div><Link to={`/product/${product._id}`} className="product-name">{product.name}</Link><div className="product-bottom"><strong>₹{product.price.toLocaleString('en-IN')}</strong><Link to={`/product/${product._id}`} className="round-arrow" aria-label="View product"><ArrowUpRight size={17}/></Link></div><div className="seller-line">{product.seller} <span>· {product.location}</span></div></div>
  </motion.article>
}
