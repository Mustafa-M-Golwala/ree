"use client"

import { useFavorites } from "@/contexts/FavoritesContext"
import { useAuth } from "@/contexts/AuthContext"
import ProductCard from "@/components/ProductCard"
import { Button } from "@/components/ui/button"
import { Heart, Trash2, ShoppingBag, LogIn } from "lucide-react"
import Link from "next/link"
import { useEffect } from "react"

export default function FavoritesPage() {
  const { favorites, loading, clearFavorites, refreshFavorites } = useFavorites()
  const { user } = useAuth()

  useEffect(() => {
    console.log("Favorites page mounted - current favorites:", favorites)
    console.log("Favorites count:", favorites.length)
    console.log("User:", user)
  }, [favorites, user])

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-20">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center py-16">
            <Heart className="h-16 w-16 text-gray-300 dark:text-gray-700 mx-auto mb-4" />
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">Login Required</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md mx-auto">
              Please login to view and manage your favorite products.
            </p>
            <Button asChild>
              <Link href="/" className="flex items-center gap-2">
                <LogIn className="h-5 w-5" />
                Login to Continue
              </Link>
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-20">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-3">
            <Heart className="h-8 w-8 text-red-500 fill-current" />
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">My Favorites</h1>
              <p className="text-gray-600 dark:text-gray-400">
                {loading ? "Loading..." : `${favorites.length} ${favorites.length === 1 ? "item" : "items"} saved`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={refreshFavorites}
              disabled={loading}
              className="dark:text-white dark:border-gray-700 dark:hover:bg-gray-800 bg-transparent"
            >
              Refresh
            </Button>
            {favorites.length > 0 && (
              <Button
                variant="outline"
                onClick={clearFavorites}
                className="text-red-600 dark:text-red-400 border-red-200 dark:border-red-800 hover:bg-red-50 dark:hover:bg-red-950 bg-transparent"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Clear All
              </Button>
            )}
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="text-gray-600 dark:text-gray-400 mt-2">Loading favorites...</p>
          </div>
        )}

        {/* Content */}
        {!loading && (
          <>
            {favorites.length === 0 ? (
              <div className="text-center py-16">
                <Heart className="h-16 w-16 text-gray-300 dark:text-gray-700 mx-auto mb-4" />
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">No favorites yet</h2>
                <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md mx-auto">
                  Start browsing and click the heart icon on products you love to save them here.
                </p>
                <Link href="/products">
                  <Button className="flex items-center gap-2">
                    <ShoppingBag className="h-5 w-5" />
                    Browse Products
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-8">
                {favorites.map((product, index) => (
                  <div key={product._id}>
                    <ProductCard product={product} />
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
