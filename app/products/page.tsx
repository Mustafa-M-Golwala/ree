"use client"

import { useState, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { getProducts, getCategories } from "@/lib/api"
import { useToast } from "@/hooks/use-toast"
import type { Product, Category } from "@/lib/types"
import ProductCard from "@/components/ProductCard"
import { Filter, X } from "lucide-react"
import Link from "next/link"

export default function ProductsPage() {
  const searchParams = useSearchParams()
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [showFilters, setShowFilters] = useState(false)
  const { toast } = useToast()

  // NEW PRINTABLE FILTER (from URL)
  const urlPrintable = searchParams?.get("printable") === "true"
  const [printableOnly, setPrintableOnly] = useState(urlPrintable)

  // Other Filters
  const [searchTerm, setSearchTerm] = useState(searchParams?.get("search") || "")
  const [selectedCategory, setSelectedCategory] = useState(searchParams?.get("category") || "all")
  const [minPrice, setMinPrice] = useState("")
  const [maxPrice, setMaxPrice] = useState("")
  const [selectedSizes, setSelectedSizes] = useState<string[]>([])

  const allSizes = Array.from(new Set(products.flatMap((p) => p.sizes || []).filter(Boolean))).sort()

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        const [p, c] = await Promise.all([getProducts(), getCategories()])
        setProducts(p)
        setCategories(c)
      } catch (error) {
        console.error("Failed to fetch:", error)
        toast({
          title: "Error",
          description: "Failed to load products. Check backend.",
          variant: "destructive",
        })
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [toast])

  // Update state if URL changes
  useEffect(() => {
    const urlPrintable = searchParams?.get("printable") === "true"
    setPrintableOnly(urlPrintable)
  }, [searchParams])

  // Filtering logic
  useEffect(() => {
    let filtered = [...products]

    if (searchTerm) {
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          p.description.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    if (selectedCategory !== "all") {
      filtered = filtered.filter((p) => p.category === selectedCategory)
    }

    if (minPrice) filtered = filtered.filter((p) => p.price >= parseFloat(minPrice))
    if (maxPrice) filtered = filtered.filter((p) => p.price <= parseFloat(maxPrice))

    if (selectedSizes.length > 0) {
      filtered = filtered.filter((p) => p.sizes?.some((s) => selectedSizes.includes(s)))
    }

    // ⭐ NEW: Printable Filter
    if (printableOnly) {
      filtered = filtered.filter((p) => p.printable === true)
    }

    setFilteredProducts(filtered)
  }, [products, searchTerm, selectedCategory, minPrice, maxPrice, selectedSizes, printableOnly])

  const handleSizeChange = (size: string, checked: boolean) => {
    checked
      ? setSelectedSizes([...selectedSizes, size])
      : setSelectedSizes(selectedSizes.filter((s) => s !== size))
  }

  const clearFilters = () => {
    setSearchTerm("")
    setSelectedCategory("all")
    setMinPrice("")
    setMaxPrice("")
    setSelectedSizes([])
    setPrintableOnly(false)
  }

  const hasActiveFilters =
    searchTerm || selectedCategory !== "all" || minPrice || maxPrice || selectedSizes.length > 0 || printableOnly

  const getSearchMessage = () => {
    if (printableOnly) return "Customisable Products"
    if (searchTerm) return `Search results for "${searchTerm}"`
    if (selectedCategory !== "all") return `${selectedCategory} Collection`
    return "All Products"
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8 dark:text-white">Products</h1>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-start mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">{getSearchMessage()}</h1>
        </div>

        <Button variant="outline" onClick={() => setShowFilters(!showFilters)} className="md:hidden">
          <Filter className="h-4 w-4 mr-2" /> Filters
        </Button>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        {/* SIDEBAR */}
        <div className={`md:w-64 space-y-6 ${showFilters ? "block" : "hidden md:block"}`}>
          <Card className="dark:bg-gray-900 dark:border-gray-800">
            <CardHeader>
              <CardTitle className="flex items-center justify-between dark:text-white">
                Filters
                {hasActiveFilters && (
                  <Button variant="ghost" size="sm" onClick={clearFilters}>
                    <X className="h-4 w-4 mr-1" /> Clear
                  </Button>
                )}
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-6">
              {/* PRINTABLE FILTER */}
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="printable"
                  checked={printableOnly}
                  onCheckedChange={(checked) => setPrintableOnly(checked as boolean)}
                />
                <Label htmlFor="printable" className="dark:text-gray-300">
                  Customisable Only
                </Label>
              </div>

              {/* Search */}
              <div>
                <Label className="dark:text-gray-300">Search</Label>
                <Input
                  placeholder="Search products..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="dark:bg-gray-800 dark:text-white"
                />
              </div>

              {/* Category */}
              <div>
                <Label className="dark:text-gray-300">Category</Label>
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger className="dark:bg-gray-800 dark:text-white">
                    <SelectValue placeholder="All Categories" />
                  </SelectTrigger>
                  <SelectContent className="dark:bg-gray-800">
                    <SelectItem value="all">All</SelectItem>
                    {categories.map((c) => (
                      <SelectItem key={c._id} value={c.name}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Price */}
              <div>
                <Label className="dark:text-gray-300">Price Range</Label>
                <div className="grid grid-cols-2 gap-2">
                  <Input value={minPrice} onChange={(e) => setMinPrice(e.target.value)} placeholder="Min" />
                  <Input value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} placeholder="Max" />
                </div>
              </div>

              {/* Sizes */}
              {allSizes.length > 0 && (
                <div>
                  <Label className="dark:text-gray-300">Sizes</Label>
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    {allSizes.map((size) => (
                      <div key={size} className="flex items-center space-x-2">
                        <Checkbox
                          checked={selectedSizes.includes(size)}
                          onCheckedChange={(checked) => handleSizeChange(size, checked as boolean)}
                        />
                        <Label className="text-sm dark:text-gray-300">{size}</Label>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* PRODUCTS GRID */}
        <div className="flex-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-8">
            {filteredProducts.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
