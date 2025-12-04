"use client"

import { useState, useEffect, useRef } from "react"
import Link from "next/link"
import type { Product } from "@/lib/types"
import { getProducts } from "@/lib/api"
import ProductCard from "./ProductCard"
import { useToast } from "@/hooks/use-toast"
import { Button } from "@/components/ui/button"
import { ArrowRight } from "lucide-react"

// ⭐ Bigger cards WITHOUT clipping
function FeaturedBigCard({ product }: { product: Product }) {
  return (
    <div className="p-4"> 
      <div className="scale-[1.1] hover:scale-[1.15] transition-all duration-300 origin-center">
        <div className="shadow-xl border border-white/10 rounded-2xl overflow-hidden bg-black">
          <ProductCard product={product} />
        </div>
      </div>
    </div>
  )
}

export default function FeaturedProductsSection() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [index, setIndex] = useState(0)
  const sliderRef = useRef<HTMLDivElement | null>(null)
  const { toast } = useToast()

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const data = await getProducts()
        const nonCustomizable = data.filter((p: Product) => !p.printable)
        setProducts(nonCustomizable)
      } catch {
        toast({
          title: "Error",
          description: "Failed to load featured products.",
          variant: "destructive",
        })
      } finally {
        setLoading(false)
      }
    }
    fetchProducts()
  }, [toast])

  // Infinite loop logic (duplicate list)
  const extended = [...products, ...products]

  useEffect(() => {
    if (products.length === 0) return

    const timer = setInterval(() => {
      setIndex((prev) => prev + 1)
    }, 3500)

    return () => clearInterval(timer)
  }, [products])

  useEffect(() => {
    if (!sliderRef.current) return

    const CARD_WIDTH = 380 // ⭐ bigger card width
    const move = index * CARD_WIDTH

    sliderRef.current.style.transform = `translateX(-${move}px)`

    if (index >= products.length) {
      setTimeout(() => {
        sliderRef.current!.style.transition = "none"
        setIndex(0)
        sliderRef.current!.style.transform = "translateX(0px)"
      }, 480)

      setTimeout(() => {
        if (sliderRef.current)
          sliderRef.current.style.transition = "transform 0.5s ease-out"
      }, 520)
    }
  }, [index, products.length])

  if (loading || products.length === 0) return null

  return (
    <section className="bg-black text-white py-24 relative overflow-hidden w-full">

      {/* Header */}
      <div className="container mx-auto px-4 text-center mb-16 relative z-10">
        <h2 className="text-4xl md:text-6xl font-bold mb-4">
          Featured <span className="text-gray-400">Products</span>
        </h2>
        <p className="text-gray-400 text-lg max-w-2xl mx-auto">
          Handpicked selections that represent our best craftsmanship.
        </p>
      </div>

      {/* ⭐ NON-CLIPPING SLIDER */}
      <div className="overflow-hidden w-full py-6"> 
        <div
          ref={sliderRef}
          className="flex gap-6 transition-transform duration-500 ease-out"
          style={{
            width: `${extended.length * 380}px`,
          }}
        >
          {extended.map((product, i) => (
            <div key={i} className="min-w-[360px]"> {/* ⭐ bigger and not clipping */}
              <FeaturedBigCard product={product} />
            </div>
          ))}
        </div>
      </div>

      {/* Button */}
      <div className="text-center mt-12">
        <Link href="/products">
          <Button
            size="lg"
            variant="outline"
            className="border-2 border-white text-white text-lg px-8 py-4"
          >
            View All Products
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </Link>
      </div>
    </section>
  )
}
