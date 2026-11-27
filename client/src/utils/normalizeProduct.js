export default function normalizeProduct(p){
 return {...p,_id:p._id||p.id,name:p.name||p.title||'Untitled object',image:p.image||p.images?.[0]?.url||'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=900&q=80',seller:typeof p.seller==='object'?(p.seller?.name||'Independent seller'):(p.sellerName||'Independent seller'),location:typeof p.location==='object'?[p.location.city,p.location.state].filter(Boolean).join(', '):p.location,condition:p.condition||'Good',tag:p.tag||'New listing'}
}
