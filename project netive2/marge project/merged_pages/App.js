import React from "react"
import { CartProvider } from "./CartContext"
import NavBar from "./NavBar"

export default function App() {
  return (
    <CartProvider>
      <NavBar />
    </CartProvider>
  )
}
