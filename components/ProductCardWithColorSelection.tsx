"use client"

import type React from "react"
import { useState } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { ShoppingCart, Palette, Heart } from "lucide-react"
import type { Product } from "@/lib/types"
import { useFavorites } from "@/contexts/FavoritesContext"
import { useAuth } from "@/contexts/AuthContext"
import AddToCartModal from "./AddToCartModal"
import LoginModal from "./LoginModal"

interface ProductCardWithColorSelectionProps {
  product: Product
  discountedPrice?: number
  showColors?: boolean
}

const getColorValue = (color: string): string => {
  const colorMap: { [key: string]: string } = {
    black: "#000000",
    white: "#FFFFFF",
    red: "#EF4444",
    blue: "#3B82F6",
    gray: "#9CA3AF",
    navy: "#1E3A8A",
    green: "#22C55E",
    brown: "#92400E",
  }
  return colorMap[color.toLowerCase()] || color
}

export default function ProductCardWithColorSelection({
  product,
  discountedPrice,
  showColors = false,
}: ProductCardWithColorSelectionProps) {
  const [showModal, setShowModal] = useState(false)
  const [showLoginModal, setShowLoginModal] = useState(false)
  const [favoriteLoading, setFavoriteLoading] = useState(false)
  const router = useRouter()
  const { addToFavorites, removeFromFavorites, isFavorite } = useFavorites()
  const { user } = useAuth()
  const isProductFavorite = isFavorite(product._id)

  const handleFavoriteClick = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    if (!user) {
      setShowLoginModal(true)
      return
    }

    try {
      setFavoriteLoading(true)
      if (isProductFavorite) {
        await removeFromFavorites(product._id)
      } else {
        await addToFavorites(product)
      }
    } catch (error) {
      console.error("Error toggling favorite:", error)
      alert("Error updating favorites. Please try again.")
    } finally {
      setFavoriteLoading(false)
    }
  }

  const handleViewProduct = () => {
    router.push(`/products/${product._id}`)
  }

  const handleAddToCartClick = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    if (!user) {
      setShowLoginModal(true)
      return
    }

    setShowModal(true)
  }

  return (
    <>
      <Card className="group overflow-hidden transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
        <div className="relative aspect-square overflow-hidden">
          <Image
            src={(product.images && product.images[0]) || product.image || "/placeholder.svg?height=300&width=300"}
            alt={product.name}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />

          {product.printable && (
            <Badge className="absolute top-2 left-2 bg-blue-600 text-white flex items-center gap-1">
              <Palette className="h-3 w-3" />
              Customizable
            </Badge>
          )}

          <button
            onClick={handleFavoriteClick}
            disabled={favoriteLoading}
            className={`absolute top-2 right-2 p-2 rounded-full transition-all duration-200 z-20 shadow-md ${
              favoriteLoading
                ? "bg-gray-300 cursor-not-allowed"
                : isProductFavorite
                  ? "bg-red-500 text-white"
                  : "bg-white/90 text-gray-600 hover:bg-white hover:text-red-500"
            }`}
            aria-label={isProductFavorite ? "Remove from favorites" : "Add to favorites"}
          >
            <Heart className={`h-4 w-4 transition-all duration-200 ${isProductFavorite ? "fill-current" : ""}`} />
          </button>

          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300" />
        </div>

        <CardContent className="p-4">
          <div className="space-y-2">
            <div className="flex items-start justify-between">
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-gray-900 dark:text-white truncate">{product.name}</h3>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant="secondary" className="text-xs">
                    {product.category}
                  </Badge>
                  {product.printable && (
                    <div className="flex items-center gap-1 px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full text-xs">
                      <Palette className="h-3 w-3" />
                      Printable
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex flex-col">
                {discountedPrice ? (
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-400 dark:text-gray-500 line-through">
                      ₹{product.price.toFixed(2)}
                    </span>
                    <span className="text-lg font-bold text-green-600 dark:text-green-400">
                      ₹{discountedPrice.toFixed(2)}
                    </span>
                  </div>
                ) : (
                  <span className="text-lg font-bold text-green-600 dark:text-green-400">
                    ₹{product.price.toFixed(2)}
                  </span>
                )}
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button onClick={handleViewProduct} className="flex-1">
                <Button
                  variant="outline"
                  className="w-full text-sm bg-transparent dark:text-white dark:border-gray-600 dark:hover:bg-gray-800"
                >
                  View Details
                </Button>
              </button>
              <Button onClick={handleAddToCartClick} className="flex-1 text-sm flex items-center gap-1">
                <ShoppingCart className="h-4 w-4" />
                Add to Cart
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {showModal && <AddToCartModal product={product} isOpen={showModal} onClose={() => setShowModal(false)} />}
      {showLoginModal && (
        <LoginModal
          isOpen={showLoginModal}
          onClose={() => setShowLoginModal(false)}
          onSwitchToRegister={() => setShowLoginModal(false)}
        />
      )}
    </>
  )
}
