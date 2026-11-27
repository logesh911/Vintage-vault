import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Heart, MapPin, MessageCircle, ShieldCheck, ShoppingBag } from 'lucide-react'
import { products } from '../data/products'
import { useCart } from '../context/CartContext'
import { useState } from 'react'
export default function ProductDetail() {
  const { id } = useParams()
  const product = products.find(p=>p._id===id)
  const { addToCart } = useCart()
  const [saved,setSaved] = useState(false)
  if(!product) return <section className="section-wrap page-section"><h2>Object not found</h2><Link to="/shop">Back to the collection</Link></section>
  return <section className="section-wrap page-section"><Link to="/shop" className="back-link"><ArrowLeft size={16}/> Back to collection</Link><div className="detail-layout"><div className="detail-image"><img src={product.image} alt={product.name}/><span className="product-tag">{product.tag}</span></div><div className="detail-copy"><div className="eyebrow">{product.category} · {product.year}</div><h1>{product.name}</h1><div className="detail-price">₹{product.price.toLocaleString('en-IN')}</div><p className="detail-description">{product.description}</p><div className="spec-list"><div><span>Condition</span><b>{product.condition}</b></div><div><span>Era / year</span><b>{product.year}</b></div><div><span>Location</span><b>{product.location}</b></div></div><div className="seller-card"><div className="seller-avatar">{product.seller.slice(0,1)}</div><div><b>{product.seller}</b><small>Collector & independent seller · ★ {product.rating}</small></div><ShieldCheck className="seller-check"/></div><div className="detail-actions"><button className="button button-primary" onClick={()=>addToCart(product)}><ShoppingBag size={17}/> Add to bag</button><button className="button button-outline" onClick={()=>setSaved(!saved)}><Heart size={17} fill={saved?'currentColor':'none'}/> {saved?'Saved':'Wishlist'}</button></div><Link to="/messages" className="button button-quiet"><MessageCircle size={17}/> Message seller / make an offer</Link><p className="detail-location"><MapPin size={15}/> Listed in {product.location}</p><div className="seller-note">Have a question about condition, provenance or delivery? Contact the seller before placing an order. Vintage age and authenticity details should be verified with the seller.</div></div></div></section>
}
