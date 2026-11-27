import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, SlidersHorizontal } from 'lucide-react'
import ProductCard from '../components/ProductCard'
import { products, categories } from '../data/products'
export default function Shop() {
  const [params] = useSearchParams()
  const [query,setQuery] = useState('')
  const [category,setCategory] = useState(params.get('category') || 'All objects')
  const [sort,setSort] = useState('featured')
  const filtered = useMemo(() => {
    let result = products.filter(p => (category === 'All objects' || p.category === category) && `${p.name} ${p.category} ${p.seller}`.toLowerCase().includes(query.toLowerCase()))
    if(sort === 'low') result = [...result].sort((a,b)=>a.price-b.price)
    if(sort === 'high') result = [...result].sort((a,b)=>b.price-a.price)
    return result
  },[query,category,sort])
  return <section className="section-wrap page-section"><div className="page-intro"><div className="eyebrow">THE COLLECTION</div><h1>Explore the <em>vault.</em></h1><p>Find old favourites, future heirlooms and objects with a story.</p></div><div className="shop-toolbar"><div className="search-field"><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search objects, brands, sellers..."/></div><div className="select-wrap"><SlidersHorizontal size={16}/><select value={sort} onChange={e=>setSort(e.target.value)}><option value="featured">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select></div></div><div className="filter-chips">{categories.map(c=><button key={c} className={category===c?'chip active':'chip'} onClick={()=>setCategory(c)}>{c}</button>)}</div><div className="results-line">{filtered.length} objects to discover</div><div className="product-grid">{filtered.map((p,i)=><ProductCard key={p._id} product={p} index={i}/>)}</div>{!filtered.length&&<div className="empty-state">No objects found. Try another search or category.</div>}</section>
}
