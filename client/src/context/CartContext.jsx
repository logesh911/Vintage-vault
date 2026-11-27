
import { createContext, useContext, useState } from 'react'

const CartContext = createContext(null)

export function CartProvider({ children }) {
  const [items, setItems] = useState([])

  const addToCart = product => setItems(current => {
    const found = current.find(item => item._id === product._id)

    return found
      ? current.map(item =>
          item._id === product._id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      : [...current, { ...product, quantity: 1 }]
  })

  const removeFromCart = id =>
    setItems(current => current.filter(item => item._id !== id))

  const updateQuantity = (id, quantity) =>
    setItems(current =>
      current.map(item =>
        item._id === id
          ? { ...item, quantity: Math.max(1, quantity) }
          : item
      )
    )

  const clearCart = () => setItems([])

  const count = items.reduce((n, p) => n + p.quantity, 0)

  const total = items.reduce(
    (n, p) => n + p.price * p.quantity,
    0
  )

  return (
    <CartContext.Provider value={{
      items,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      count,
      total
    }}>
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => useContext(CartContext)
