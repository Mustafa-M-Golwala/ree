"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { getCategories } from "@/lib/api"
import type { Category } from "@/lib/types"
import { ArrowRight, Tags } from "lucide-react"

export default function CategorySection() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [visible, setVisible] = useState<boolean[]>([])
  const { toast } = useToast()

  useEffect(() => {
    const fetchCategoriesData = async () => {
      try {
        setLoading(true)
        const data = await getCategories()
        setCategories(data)
        setVisible(new Array(data.length).fill(false))
      } catch (error) {
        console.error("Failed to fetch categories:", error)
        toast({
          title: "Error",
          description: "Failed to load categories. Please ensure the backend is running.",
          variant: "destructive",
        })

        const fallbackData: Category[] = [
          { _id: "1", name: "Oversized T-Shirt", description: "Comfortable and stylish oversized tees", image: "/oversized-t-shirt-category.jpg" },
          { _id: "2", name: "Round Neck T-Shirts", description: "Classic round neck t-shirts for everyday wear", image: "/round-neck-t-shirts-category.jpg" },
          { _id: "3", name: "Hoodies", description: "Warm and cozy hoodies for all seasons", image: "/hoodies-category.jpg" },
          { _id: "4", name: "Polo T-Shirt", description: "Smart casual polo shirts", image: "/polo-t-shirt-category.jpg" },
          { _id: "5", name: "Sweatshirts", description: "Soft layers for every day", image: "/sweatshirts-category.jpg" },
          { _id: "6", name: "Jackets", description: "Outerwear that stands out", image: "/jackets-category.jpg" },
        ]
        setCategories(fallbackData)
        setVisible(new Array(fallbackData.length).fill(false))
      } finally {
        setLoading(false)
      }
    }
    fetchCategoriesData()
  }, [toast])

  useEffect(() => {
    if (!categories.length) return

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute("data-index") || 0)
            setVisible((prev) => {
              const next = [...prev]
              next[idx] = true
              return next
            })
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.18 }
    )

    document.querySelectorAll<HTMLElement>(".cat-card").forEach((el) => observer.observe(el))

    return () => observer.disconnect()
  }, [categories])

  if (loading) {
    return (
      <section className="bg-white dark:bg-gray-950 py-16">
        <div className="container mx-auto px-4">
          <div className="flex items-end justify-between mb-8">
            <div>
              <div className="h-8 w-56 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
              <div className="h-4 w-72 bg-gray-100 dark:bg-gray-800 rounded mt-2 animate-pulse" />
            </div>
            <div className="h-10 w-28 bg-gray-100 dark:bg-gray-800 rounded animate-pulse" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-80 rounded-xl bg-gray-100 dark:bg-gray-800 animate-pulse" />
            ))}
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="bg-white dark:bg-gray-950 py-20">
      <div className="container mx-auto px-4">
        <div className="flex items-end justify-between mb-10">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">Shop by Category</h2>
            <p className="text-gray-600 dark:text-gray-300">
              Discover our carefully curated collections designed for every lifestyle and occasion.
            </p>
          </div>
          <Link href="/products" className="hidden md:inline-block">
            <Button variant="ghost" className="group dark:text-white dark:hover:bg-gray-800">
              View All
              <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((category, index) => {
            const link = `/products?category=${encodeURIComponent(category.name)}`

            return (
              <Link key={category._id} href={link} className="block">
                <Card
                  data-index={index}
                  className={[
                    "cat-card overflow-hidden shadow-sm",
                    "border border-transparent dark:border-white/15",   // 🌟 White outline added here
                    "dark:bg-gray-900 bg-white",
                    "transition-all duration-700 ease-out cursor-pointer",
                    visible[index] ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6",
                  ].join(" ")}
                  style={{ transitionDelay: `${index * 60}ms` }}
                >
                  <div className="relative h-72 md:h-80 group">
                    {category.image ? (
                      <Image
                        src={category.image}
                        alt={category.name}
                        fill
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                        <Tags className="h-8 w-8 text-gray-400 dark:text-gray-600" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-70 transition-opacity duration-700 group-hover:opacity-90" />
                  </div>

                  <CardContent className="p-5">
                    <h3 className="text-lg font-semibold text-black dark:text-white">{category.name}</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                      {category.description}
                    </p>
                    <Button
                      variant="outline"
                      className="w-full mt-4 bg-white dark:bg-gray-800 dark:text-white dark:border-gray-700 hover:bg-black dark:hover:bg-white hover:text-white dark:hover:text-black"
                    >
                      Explore
                    </Button>
                  </CardContent>
                </Card>
              </Link>
            )
          })}
        </div>
      </div>
    </section>
  )
}
