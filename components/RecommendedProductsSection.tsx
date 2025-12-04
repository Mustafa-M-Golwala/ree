"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import type { Product } from "@/lib/types"
import { getProducts } from "@/lib/api"
import ProductCard from "./ProductCard"
import { useToast } from "@/hooks/use-toast"
import { Button } from "@/components/ui/button"
import { ArrowRight } from "lucide-react"

// Function to shuffle array and get random items
function getRandomProducts(products: Product[], count: number): Product[] {
  const shuffled = [...products].sort(() => 0.5 - Math.random())
  return shuffled.slice(0, count)
}

export default function RecommendedProductsSection() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [visibleItems, setVisibleItems] = useState<boolean[]>([])
  const { toast } = useToast()

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true)
        const data = await getProducts()
        const customizableProducts = data.filter((p: Product) => p.printable)
        const recommendedProducts = getRandomProducts(customizableProducts, 8)
        setProducts(recommendedProducts)
        setVisibleItems(new Array(recommendedProducts.length).fill(false))
      } catch (error) {
        console.error("Failed to fetch recommended products:", error)
        toast({
          title: "Error",
          description: "Failed to load recommended products.",
          variant: "destructive",
        })
      } finally {
        setLoading(false)
      }
    }

    fetchProducts()
  }, [toast])

  // Animate items on scroll
  useEffect(() => {
    if (products.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = Number.parseInt(entry.target.getAttribute("data-index") || "0")
            setTimeout(() => {
              setVisibleItems((prev) => {
                const newVisible = [...prev]
                newVisible[index] = true
                return newVisible
              })
            }, index * 100)
          }
        })
      },
      { threshold: 0.1 },
    )

    const elements = document.querySelectorAll(".recommended-item")
    elements.forEach((el) => observer.observe(el))

    return () => observer.disconnect()
  }, [products])

  if (loading || products.length === 0) {
    return null
  }

  return (
    <section className="bg-gray-50 dark:bg-slate-900 py-20">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-6 text-gray-900 dark:text-white">
            Customisable <span className="text-blue-600 dark:text-blue-400">Products</span>
          </h2>
          <p className="text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto leading-relaxed">
            Discover our curated selection of products picked just for you
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-12">
          {products.map((product, index) => (
            <div
              key={product._id}
              data-index={index}
              className={`recommended-item transform transition-all duration-700 ${
                visibleItems[index] ? "translate-y-0 opacity-100 scale-100" : "translate-y-12 opacity-0 scale-95"
              }`}
              style={{
                transitionDelay: `${index * 100}ms`,
              }}
            >
              <ProductCard product={product} />
            </div>
          ))}
        </div>

        <div className="text-center">
          <Link href="/products?printable=true">
            <Button
              size="lg"
              className="bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-700 text-white text-lg px-8 py-4 group relative overflow-hidden"
            >
              <span className="relative z-10 flex items-center">
                Explore More
                <ArrowRight className="ml-2 h-5 w-5 transition-all duration-300 group-hover:translate-x-2" />
              </span>
            </Button>
          </Link>
        </div>
      </div>
    </section>
  )
}
