"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import { useAuth } from "@/contexts/AuthContext"
import type { Product } from "@/lib/types"

interface CartItem extends Product {
  quantity: number
  selectedSize?: string
  customFrontImage?: File | null
  customBackImage?: File | null
}

interface CartContextType {
  items: CartItem[]
  addToCart: (product: CartItem) => void
  removeFromCart: (productId: string, selectedSize?: string) => void
  updateQuantity: (productId: string, quantity: number, selectedSize?: string) => void
  clearCart: () => void
  getTotalPrice: () => number
}

const CartContext = createContext<CartContextType | undefined>(undefined)

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])
  const { user } = useAuth()

  // Clear cart when user logs out
  useEffect(() => {
    if (!user) {
      setItems([])
    }
  }, [user])

  const addToCart = (product: CartItem) => {
    // Only allow adding to cart if user is logged in
    if (!user) {
      alert("Please login to add items to cart")
      return
    }

    setItems((prevItems) => {
      // Find existing item by _id AND selectedSize
      const existingItemIndex = prevItems.findIndex(
        (item) => item._id === product._id && item.selectedSize === product.selectedSize,
      )

      if (existingItemIndex > -1) {
        // If item with same ID and size exists, update its quantity
        const updatedItems = [...prevItems]
        updatedItems[existingItemIndex] = {
          ...updatedItems[existingItemIndex],
          quantity: updatedItems[existingItemIndex].quantity + product.quantity,
        }
        return updatedItems
      }
      // Otherwise, add as a new item
      return [...prevItems, product]
    })
  }

  const removeFromCart = (productId: string, selectedSize?: string) => {
    if (!user) return

    setItems((prevItems) => prevItems.filter((item) => !(item._id === productId && item.selectedSize === selectedSize)))
  }

  const updateQuantity = (productId: string, quantity: number, selectedSize?: string) => {
    if (!user) return

    if (quantity <= 0) {
      removeFromCart(productId, selectedSize)
      return
    }

    setItems((prevItems) =>
      prevItems.map((item) =>
        item._id === productId && item.selectedSize === selectedSize ? { ...item, quantity } : item,
      ),
    )
  }

  const clearCart = () => {
    setItems([])
  }

  const getTotalPrice = () => {
    return items.reduce((total, item) => total + item.price * item.quantity, 0)
  }

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        getTotalPrice,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider")
  }
  return context
}
