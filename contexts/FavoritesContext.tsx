"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import { useAuth } from "@/contexts/AuthContext"
import {
  addToFavorites as addToFavoritesAPI,
  removeFromFavorites as removeFromFavoritesAPI,
  getFavorites,
} from "@/lib/api"
import type { Product } from "@/lib/types"
import { useToast } from "@/hooks/use-toast"

interface FavoritesContextType {
  favorites: Product[]
  addToFavorites: (product: Product) => Promise<void>
  removeFromFavorites: (productId: string) => Promise<void>
  isFavorite: (productId: string) => boolean
  loading: boolean
  refreshFavorites: () => Promise<void>
  clearFavorites: () => Promise<void>
}

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined)

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [favorites, setFavorites] = useState<Product[]>([])
  const [loading, setLoading] = useState(false)
  const { user } = useAuth()
  const { toast } = useToast()

  // Load favorites when user logs in
  useEffect(() => {
    if (user) {
      loadFavorites()
    } else {
      setFavorites([])
    }
  }, [user])

  const loadFavorites = async () => {
    if (!user) return

    try {
      setLoading(true)
      console.log("[v0] Loading favorites for user:", user._id)
      const userFavorites = await getFavorites()
      console.log("[v0] Favorites loaded:", userFavorites)
      setFavorites(userFavorites || [])
    } catch (error: any) {
      console.error("[v0] Failed to load favorites:", error)
      setFavorites([])
      toast({
        title: "Error",
        description: "Failed to load favorites",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const addToFavorites = async (product: Product) => {
    if (!user) {
      toast({
        title: "Login Required",
        description: "Please login to add favorites",
        variant: "destructive",
      })
      return
    }

    try {
      console.log("[v0] Adding to favorites:", product._id)
      await addToFavoritesAPI(product._id)
      setFavorites((prev) => [...prev, product])
      toast({
        title: "Added to Favorites",
        description: `${product.name} has been added to your favorites`,
      })
    } catch (error: any) {
      console.error("[v0] Failed to add to favorites:", error)
      toast({
        title: "Error",
        description: "Failed to add to favorites",
        variant: "destructive",
      })
      throw error
    }
  }

  const removeFromFavorites = async (productId: string) => {
    if (!user) return

    try {
      console.log("[v0] Removing from favorites:", productId)
      await removeFromFavoritesAPI(productId)
      setFavorites((prev) => prev.filter((product) => product._id !== productId))
      const product = favorites.find((p) => p._id === productId)
      toast({
        title: "Removed from Favorites",
        description: `${product?.name || "Product"} has been removed from your favorites`,
      })
    } catch (error: any) {
      console.error("[v0] Failed to remove from favorites:", error)
      toast({
        title: "Error",
        description: "Failed to remove from favorites",
        variant: "destructive",
      })
      throw error
    }
  }

  const isFavorite = (productId: string) => {
    return favorites.some((product) => product._id === productId)
  }

  const refreshFavorites = async () => {
    await loadFavorites()
  }

  const clearFavorites = async () => {
    if (!user) return
    try {
      setFavorites([])
      toast({
        title: "Success",
        description: "All favorites have been cleared",
      })
    } catch (error: any) {
      console.error("[v0] Failed to clear favorites:", error)
      toast({
        title: "Error",
        description: "Failed to clear favorites",
        variant: "destructive",
      })
    }
  }

  return (
    <FavoritesContext.Provider
      value={{
        favorites,
        addToFavorites,
        removeFromFavorites,
        isFavorite,
        loading,
        refreshFavorites,
        clearFavorites,
      }}
    >
      {children}
    </FavoritesContext.Provider>
  )
}

export function useFavorites() {
  const context = useContext(FavoritesContext)
  if (context === undefined) {
    throw new Error("useFavorites must be used within a FavoritesProvider")
  }
  return context
}
