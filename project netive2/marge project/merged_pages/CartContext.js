import React, { createContext, useState, useMemo } from "react"

export const CartContext = createContext()

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([])

  const addToCart = (product) => {
    setCartItems((prev) => {
      const pid = product.id || product._id
      const exists = prev.find((item) => item.id === pid)
      if (exists) {
        return prev.map((item) =>
          item.id === pid ? { ...item, quantity: item.quantity + 1 } : item
        )
      } else {
        const toAdd = { ...product, id: pid, quantity: 1 }
        return [...prev, toAdd]
      }
    })
  }

  const updateQuantity = (id, newQuantity) => {
    if (newQuantity < 1) return
    setCartItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, quantity: newQuantity } : item
      )
    )
  }

  const removeItem = (id) =>
    setCartItems((prev) => prev.filter((item) => item.id !== id))

  const cartSummary = useMemo(() => {
    const subtotal = cartItems.reduce(
      (acc, item) => acc + (item.price || 0) * item.quantity,
      0
    )
    const TAX_RATE = 0.15
    const SHIPPING_COST = 50
    const tax = subtotal * TAX_RATE
    const total = subtotal + tax + SHIPPING_COST
    return { subtotal, tax, total }
  }, [cartItems])

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        updateQuantity,
        removeItem,
        cartSummary,
      }}>
      {children}
    </CartContext.Provider>
  )
}
