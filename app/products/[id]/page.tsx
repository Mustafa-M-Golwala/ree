"use client"

import { useEffect, useMemo, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import type { Product } from "@/lib/types"
import { getProduct, getProducts, getProductReviews } from "@/lib/api"
import AddToCartModal from "@/components/AddToCartModal"
import ReviewForm from "@/components/ReviewForm"
import { ChevronLeft, ChevronRight, Palette, Star } from "lucide-react"
import ProductCard from "@/components/ProductCard"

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
  return colorMap[color] || color
}

const defaultColors = ["Black", "White", "Red", "Blue", "Gray", "Navy", "Green", "Brown"]

export default function ProductDetail() {
  const params = useParams()
  const { toast } = useToast()
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [showAddToCart, setShowAddToCart] = useState(false)
  const [selectedSize, setSelectedSize] = useState<string | undefined>(undefined)
  const [activeIndex, setActiveIndex] = useState(0)
  const [recommendedProducts, setRecommendedProducts] = useState<Product[]>([])
  const [recommendedIndex, setRecommendedIndex] = useState(0)
  const [sameCategoryProducts, setSameCategoryProducts] = useState<Product[]>([])
  const [sameCategoryIndex, setSameCategoryIndex] = useState(0)
  const [reviews, setReviews] = useState<any[]>([])
  const [reviewsLoading, setReviewsLoading] = useState(false)

  const fetchReviews = async (productId: string) => {
    setReviewsLoading(true)
    try {
      const data = await getProductReviews(productId)
      setReviews(data.reviews || [])
    } catch (e) {
      console.error("Error fetching reviews:", e)
    } finally {
      setReviewsLoading(false)
    }
  }

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const data = await getProduct(params.id as string)
        setProduct(data)
        await fetchReviews(data._id)

        if (data.sizes && data.sizes.length > 0) setSelectedSize(data.sizes[0])

        const allProducts = await getProducts()
        const shuffled = [...allProducts].sort(() => 0.5 - Math.random())
        const recommended = shuffled.filter((p: Product) => p._id !== data._id).slice(0, 8)
        setRecommendedProducts(recommended)

        const categoryProducts = allProducts
          .filter((p: Product) => p.category === data.category && p._id !== data._id)
          .slice(0, 8)
        setSameCategoryProducts(categoryProducts)
      } catch (e) {
        console.error("Error fetching product:", e)
        toast({ title: "Error", description: "Failed to load product", variant: "destructive" })
      } finally {
        setLoading(false)
      }
    }
    fetchProduct()
  }, [params.id, toast])

  const images = useMemo(() => {
    if (!product) return []
    if (product.images && product.images.length > 0) return product.images
    if (product.image) return [product.image]
    return ["/generic-product-display.png"]
  }, [product])

  const prev = () => setActiveIndex((i) => (i - 1 + images.length) % images.length)
  const next = () => setActiveIndex((i) => (i + 1) % images.length)

  const prevRecommended = () => setRecommendedIndex((i) => Math.max(0, i - 1))
  const nextRecommended = () => setRecommendedIndex((i) => Math.min(recommendedProducts.length - 4, i + 1))

  const prevSameCategory = () => setSameCategoryIndex((i) => Math.max(0, i - 1))
  const nextSameCategory = () =>
    setSameCategoryIndex((i) => Math.min(Math.max(0, sameCategoryProducts.length - 4), i + 1))

  const handleAddToCart = () => {
    if (product?.sizes && product.sizes.length > 0 && !selectedSize) {
      toast({
        title: "Selection Required",
        description: "Please select a size before adding to cart.",
        variant: "destructive",
      })
      return
    }
    setShowAddToCart(true)
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="grid md:grid-cols-2 gap-8 animate-pulse">
          <div className="h-96 bg-gray-200 rounded" />
          <div className="space-y-4">
            <div className="h-8 bg-gray-200 rounded w-2/3" />
            <div className="h-4 bg-gray-200 rounded" />
            <div className="h-4 bg-gray-200 rounded w-1/2" />
          </div>
        </div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold">Product not found</h1>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid md:grid-cols-2 gap-8">
        {/* Gallery */}
        <div className="space-y-4">
          <div className="relative aspect-square bg-gray-100 rounded-lg overflow-hidden">
            <Image
              src={images[activeIndex] || "/placeholder.svg?height=600&width=600&query=product-image"}
              alt={`${product.name} image ${activeIndex + 1}`}
              fill
              className="object-cover transition-transform duration-300"
              priority
            />
            {images.length > 1 && (
              <>
                <button
                  onClick={prev}
                  className="absolute left-3 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white rounded-full p-2"
                  aria-label="Previous image"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  onClick={next}
                  className="absolute right-3 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white rounded-full p-2"
                  aria-label="Next image"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}
            {product.printable && (
              <Badge className="absolute top-4 right-4 bg-blue-600 text-white flex items-center gap-1">
                <Palette className="h-3 w-3" />
                Customizable
              </Badge>
            )}
          </div>

          {images.length > 1 && (
            <div className="grid grid-cols-5 gap-2">
              {images.map((src, i) => (
                <button
                  key={i}
                  onClick={() => setActiveIndex(i)}
                  className={`relative aspect-square rounded overflow-hidden border transition ${i === activeIndex ? "border-black dark:border-white" : "border-transparent opacity-80 hover:opacity-100"}`}
                  aria-label={`Image ${i + 1}`}
                >
                  <Image
                    src={src || "/placeholder.svg?height=120&width=120&query=thumb"}
                    alt={`Thumbnail ${i + 1}`}
                    fill
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div className="space-y-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{product.name}</h1>
              {product.printable && (
                <div className="flex items-center gap-1 px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full text-sm">
                  <Palette className="h-4 w-4" />
                  Customizable
                </div>
              )}
            </div>
            <Badge variant="secondary">{product.category}</Badge>
          </div>

          <p className="text-gray-600 dark:text-gray-400 text-lg">{product.description}</p>

          <div className="text-3xl font-bold text-green-600 dark:text-green-400">₹{product.price.toFixed(2)}</div>

          {product.sizes && product.sizes.length > 0 && (
            <div>
              <Label htmlFor="size-select">Size</Label>
              <Select onValueChange={setSelectedSize} value={selectedSize}>
                <SelectTrigger id="size-select" className="w-[180px]">
                  <SelectValue placeholder="Select a size" />
                </SelectTrigger>
                <SelectContent>
                  {product.sizes.map((size) => (
                    <SelectItem key={size} value={size}>
                      {size}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {sameCategoryProducts.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white">More from {product?.category}</h3>
              <div className="flex gap-2 overflow-x-auto pb-2">
                {sameCategoryProducts.map((prod) => (
                  <Link key={prod._id} href={`/products/${prod._id}`}>
                    <div className="group relative flex-shrink-0 h-16 w-16 rounded overflow-hidden bg-gray-100 dark:bg-gray-800 cursor-pointer hover:shadow-md transition-all duration-300">
                      <Image
                        src={(prod.images && prod.images[0]) || prod.image || "/placeholder.svg?height=80&width=80"}
                        alt={prod.name}
                        fill
                        className="object-cover group-hover:scale-110 transition-transform duration-300"
                      />
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          <Button onClick={handleAddToCart} className="w-full" size="lg">
            Add to Cart
          </Button>
        </div>
      </div>

      {/* Customer Reviews */}
      <div className="mt-16 pt-8 border-t border-gray-200 dark:border-gray-800">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-8">Customer Reviews</h2>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Review form */}
          <div className="md:col-span-1">
            <ReviewForm productId={product?._id || ""} onReviewAdded={() => fetchReviews(product?._id || "")} />
          </div>

          {/* Reviews list */}
          <div className="md:col-span-2 space-y-4">
            {reviewsLoading ? (
              <p className="text-gray-600 dark:text-gray-400">Loading reviews...</p>
            ) : reviews.length === 0 ? (
              <p className="text-gray-600 dark:text-gray-400">No reviews yet. Be the first to review this product!</p>
            ) : (
              reviews.map((review: any) => (
                <div
                  key={review._id}
                  className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-white">{review.userName || "Anonymous"}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {new Date(review.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex gap-1">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`h-4 w-4 ${
                            i < review.rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300 dark:text-gray-600"
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  {review.comment && <p className="text-gray-700 dark:text-gray-300">{review.comment}</p>}
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Recommended Products */}
      {recommendedProducts.length > 0 && (
        <div className="mt-16 pt-8 border-t border-gray-200 dark:border-gray-800">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Recommended Products</h2>

          <div className="relative">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 overflow-hidden">
              {recommendedProducts.slice(recommendedIndex, recommendedIndex + 4).map((prod) => (
                <div key={prod._id}>
                  <ProductCard product={prod} />
                </div>
              ))}
            </div>

            {recommendedProducts.length > 4 && (
              <>
                <button
                  onClick={prevRecommended}
                  disabled={recommendedIndex === 0}
                  className="absolute -left-4 top-1/2 -translate-y-1/2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed text-gray-900 dark:text-white rounded-full p-2 z-10"
                  aria-label="Previous products"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  onClick={nextRecommended}
                  disabled={recommendedIndex >= recommendedProducts.length - 4}
                  className="absolute -right-4 top-1/2 -translate-y-1/2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed text-gray-900 dark:text-white rounded-full p-2 z-10"
                  aria-label="Next products"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}
          </div>
        </div>
      )}

      <AddToCartModal product={product} isOpen={showAddToCart} onClose={() => setShowAddToCart(false)} />
    </div>
  )
}
