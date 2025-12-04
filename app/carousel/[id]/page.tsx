"use client"

import { useEffect, useMemo, useState } from "react"
import { useParams } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { getCarouselSlide, getProducts } from "@/lib/api"
import type { CarouselSlide, Product } from "@/lib/types"
import { Button } from "@/components/ui/button"

export default function SlideCollectionPage() {
  const params = useParams<{ id: string }>()
  const id = params?.id as string
  const [slide, setSlide] = useState<CarouselSlide | null>(null)
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const load = async () => {
      try {
        const s = await getCarouselSlide(id, false)
        setSlide(s)
      } catch (e) {
        console.error("[v0] Failed to fetch slide:", e)
        setError("Failed to load collection")
      }
      try {
        const all = await getProducts()
        setProducts(all)
      } catch (e) {
        console.error("[v0] Failed to fetch products:", e)
      } finally {
        setLoading(false)
      }
    }
    if (id) load()
  }, [id])

  const targetIds = useMemo(() => {
    const ids = new Set<string>()

    // Add products from slide-level productIds if they exist
    if (slide?.productIds && Array.isArray(slide.productIds)) {
      slide.productIds.forEach((p: any) => {
        const pid = typeof p === "string" ? p : p?._id
        if (pid) ids.add(pid)
      })
    }

    // Add products from all offers
    if (slide?.offers && Array.isArray(slide.offers)) {
      slide.offers.forEach((offer: any) => {
        if (offer.productIds && Array.isArray(offer.productIds)) {
          offer.productIds.forEach((p: any) => {
            const pid = typeof p === "string" ? p : p?._id
            if (pid) ids.add(pid)
          })
        }
      })
    }

    return ids
  }, [slide])

  const getProductWithDiscount = (product: Product) => {
    if (!slide?.offers) return { product, discountedPrice: null, originalPrice: product.price }

    for (const offer of slide.offers) {
      if (!offer.active || !offer.productIds?.includes(product._id)) continue

      if (offer.type === "BUNDLE" && offer.bundleQuantity && offer.bundlePrice) {
        const pricePerItem = offer.bundlePrice / offer.bundleQuantity
        return {
          product,
          discountedPrice: pricePerItem,
          originalPrice: product.price,
          offerTitle: `${offer.title} - Buy ${offer.bundleQuantity} for ₹${offer.bundlePrice}`,
          bundleQuantity: offer.bundleQuantity,
          bundlePrice: offer.bundlePrice,
        }
      }

      if (offer.type === "BOGO" && offer.buyQuantity && offer.getQuantity) {
        const totalItems = offer.buyQuantity + offer.getQuantity
        const discountedPrice = (product.price * offer.buyQuantity) / totalItems
        return {
          product,
          discountedPrice,
          originalPrice: product.price,
          offerTitle: offer.title,
        }
      }

      if (offer.type === "DISCOUNT" && offer.discountValue) {
        const discountedPrice =
          offer.discountType === "PERCENTAGE"
            ? product.price * (1 - offer.discountValue / 100)
            : product.price - offer.discountValue
        return {
          product,
          discountedPrice,
          originalPrice: product.price,
          offerTitle: offer.title,
        }
      }
    }

    return { product, discountedPrice: null, originalPrice: product.price }
  }

  const visible = useMemo(() => {
    if (!targetIds.size) return []
    return products.filter((p) => targetIds.has(p._id))
  }, [products, targetIds])

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-10">
        <p className="text-gray-600">Loading collection...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-10">
        <p className="text-red-600">{error}</p>
        <div className="mt-4">
          <Link href="/">
            <Button>Back to Home</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <header className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold">{slide?.title || "Collection"}</h1>
        {slide?.subtitle && <p className="text-gray-600 mt-1">{slide.subtitle}</p>}
        {slide?.description && <p className="text-gray-500 mt-2">{slide.description}</p>}

        {slide?.offers && slide.offers.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {slide.offers
              .filter((offer: any) => offer.active)
              .map((offer: any, idx: number) => (
                <div key={idx} className="bg-red-500 text-white px-3 py-1 rounded-full text-sm font-semibold">
                  {offer.title}
                  {offer.type === "BUNDLE" && offer.bundleQuantity && offer.bundlePrice && (
                    <span className="ml-1">
                      - {offer.bundleQuantity} for ₹{offer.bundlePrice}
                    </span>
                  )}
                  {offer.type === "BOGO" && offer.buyQuantity && offer.getQuantity && (
                    <span className="ml-1">
                      - Buy {offer.buyQuantity} Get {offer.getQuantity}
                    </span>
                  )}
                </div>
              ))}
          </div>
        )}
      </header>

      {visible.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-gray-600">No products linked to this collection yet.</p>
          <div className="mt-4">
            <Link href="/products">
              <Button>Browse All Products</Button>
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {visible.map((p) => {
            const { discountedPrice, originalPrice, offerTitle } = getProductWithDiscount(p)
            const img = (p as any).images?.[0] || p.image || "/modern-tech-product.png"
            return (
              <Link
                key={p._id}
                href={`/products/${p._id}`}
                className="group border rounded-lg overflow-hidden hover:shadow transition"
              >
                <div className="relative w-full aspect-square overflow-hidden">
                  <Image
                    src={img || "/placeholder.svg"}
                    alt={p.name}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform"
                  />
                </div>
                <div className="p-3">
                  <h3 className="font-medium truncate">{p.name}</h3>
                  <p className="text-sm text-gray-500 truncate">{p.category}</p>
                  <div className="mt-1 flex items-center gap-2">
                    {discountedPrice ? (
                      <>
                        <span className="text-sm text-gray-400 line-through">₹{originalPrice.toFixed(2)}</span>
                        <p className="font-semibold text-green-600">
                          ₹{discountedPrice.toFixed(2)}
                          {(visible.find((p) => p._id === p._id) as any)?.bundleQuantity && (
                            <span className="text-xs ml-1">
                              (₹{((visible.find((p) => p._id === p._id) as any)?.bundlePrice || 0).toFixed(0)} for{" "}
                              {(visible.find((p) => p._id === p._id) as any)?.bundleQuantity})
                            </span>
                          )}
                        </p>
                      </>
                    ) : (
                      <p className="font-semibold text-green-600">₹{originalPrice.toFixed(2)}</p>
                    )}
                  </div>
                  {offerTitle && <p className="text-xs text-red-600 mt-1 font-semibold">{offerTitle}</p>}
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
