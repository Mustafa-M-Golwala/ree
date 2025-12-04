"use client"

import type React from "react"
import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { ShoppingCart, Palette, Heart } from "lucide-react"
import type { Product } from "@/lib/types"
import { useFavorites } from "@/contexts/FavoritesContext"
import { useAuth } from "@/contexts/AuthContext"
import AddToCartModal from "./AddToCartModal"
import LoginModal from "./LoginModal"

interface ProductCardProps {
  product: Product
  discountedPrice?: number
  size?: "normal" | "large"   // ⭐ NEW
}

export default function ProductCard({ product, discountedPrice, size = "normal" }: ProductCardProps) {
  const [showModal, setShowModal] = useState(false)
  const [showLoginModal, setShowLoginModal] = useState(false)
  const [favoriteLoading, setFavoriteLoading] = useState(false)
  const { addToFavorites, removeFromFavorites, isFavorite } = useFavorites()
  const { user } = useAuth()
  const isProductFavorite = isFavorite(product._id)

  // ⭐ Different image heights for featured vs normal
  const imageHeightClass =
    size === "large" ? "aspect-[4/5]" : "aspect-square"

  const cardPadding = size === "large" ? "p-5" : "p-4"

  const titleClass =
    size === "large"
      ? "text-lg font-semibold"
      : "font-semibold"

  const priceClass =
    size === "large"
      ? "text-xl"
      : "text-lg"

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
    } finally {
      setFavoriteLoading(false)
    }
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
      <Card
        className={`
          group overflow-hidden transition-all duration-300 hover:shadow-lg hover:-translate-y-1
          dark:border dark:border-white/20
          ${size === "large" ? "rounded-xl" : ""}
        `}
      >
        {/* CLICKABLE IMAGE */}
        <Link href={`/products/${product._id}`} className="block">
          <div className={`relative overflow-hidden cursor-pointer ${imageHeightClass}`}>
            <Image
              src={(product.images && product.images[0]) || product.image || "/placeholder.svg"}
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

            {/* FAVORITE BUTTON */}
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
            >
              <Heart className={`h-4 w-4 transition-all ${isProductFavorite ? "fill-current" : ""}`} />
            </button>
          </div>
        </Link>

        <CardContent className={cardPadding}>
          <div className="space-y-2">
            {/* TITLE */}
            <Link href={`/products/${product._id}`}>
              <h3 className={`${titleClass} text-gray-900 dark:text-white truncate hover:text-blue-600`}>
                {product.name}
              </h3>
            </Link>

            {/* PRICE */}
            <div className="flex items-center justify-between">
              {discountedPrice ? (
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-400 dark:text-gray-500 line-through">
                    ₹{product.price.toFixed(2)}
                  </span>
                  <span className={`${priceClass} font-bold text-green-600 dark:text-green-400`}>
                    ₹{discountedPrice.toFixed(2)}
                  </span>
                </div>
              ) : (
                <span className={`${priceClass} font-bold text-green-600 dark:text-green-400`}>
                  ₹{product.price.toFixed(2)}
                </span>
              )}
            </div>

            {/* BUTTONS */}
            <div className="flex gap-2 pt-2">
              <Link href={`/products/${product._id}`} className="flex-1">
                <Button variant="outline" className="w-full text-sm dark:text-white dark:border-white/40">
                  View Details
                </Button>
              </Link>

              <Button onClick={handleAddToCartClick} className="flex-1 text-sm flex items-center gap-1">
                Add to Cart
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {showModal && <AddToCartModal product={product} isOpen={showModal} onClose={() => setShowModal(false)} />}
      {showLoginModal && (
        <LoginModal isOpen={showLoginModal} onClose={() => setShowLoginModal(false)} />
      )}
    </>
  )
}
