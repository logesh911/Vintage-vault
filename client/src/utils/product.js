
export function normalizeProduct(product) {
  const seller = product.seller

  const location = product.location

  const locationText = typeof location === 'string'
    ? location
    : [location?.city, location?.state]
        .filter(Boolean)
        .join(', ') || 'India'

  return {
    ...product,
    _id: product._id,
    name: product.title || product.name,
    image: product.images?.[0]?.url || product.image || '',
    seller: typeof seller === 'object'
      ? seller?.name || 'Independent seller'
      : seller || 'Independent seller',
    sellerId: typeof seller === 'object'
      ? seller?._id
      : seller,
    location: locationText,
    year: product.year || 'Unknown',
    condition: product.condition || 'Good',
    category: product.category,
    price: Number(product.price || 0),
    description: product.description || '',
    tag: product.status === 'active' ? 'Recently added' : ''
  }
}
