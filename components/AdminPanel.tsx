"use client"

import type React from "react"
import { useEffect, useMemo, useState } from "react"
import Image from "next/image"
import {
  Package,
  ShoppingBag,
  Tags,
  RefreshCw,
  ImageIcon,
  Images,
  Ticket,
  Eye,
  Trash2,
  Edit,
  Settings,
} from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useToast } from "@/hooks/use-toast"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

import {
  createProduct,
  getProducts,
  updateProduct,
  deleteProduct,
  createCategory,
  getCategories,
  updateCategory,
  deleteCategory,
  getOrders,
  updateOrderStatus,
  deleteOrderAdmin,
  // Carousel
  getCarouselSlides,
  createCarouselSlide,
  updateCarouselSlide,
  deleteCarouselSlide,
  getCoupons,
  createCoupon,
  updateCoupon,
  deleteCoupon,
  updateSettings, // Import updateSettings
} from "@/lib/api"
import type { Category, Product, Order, CarouselSlide } from "@/lib/types"

export default function AdminPanel() {
  const { toast } = useToast()

  // Data
  const [categories, setCategories] = useState<Category[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [orders, setOrders] = useState<Order[]>([])
  const [slides, setSlides] = useState<CarouselSlide[]>([])
  const [coupons, setCoupons] = useState<any[]>([])
  const [editingCoupon, setEditingCoupon] = useState<any>(null)
  const [movingText, setMovingText] = useState("")
  const [settingsLoading, setSettingsLoading] = useState(false)

  // UI/State
  const [loading, setLoading] = useState(false)
  const [backendConnected, setBackendConnected] = useState(true)
  const [showCancelledOnly, setShowCancelledOnly] = useState(false)

  // Connection diagnostics
  const [connectionStatus, setConnectionStatus] = useState({
    backend: false,
    database: false,
    lastChecked: null as Date | null,
  })

  // Editing states
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)
  const [editingSlide, setEditingSlide] = useState<CarouselSlide | null>(null)

  // Product form state (no stock)
  const [productForm, setProductForm] = useState({
    name: "",
    description: "",
    price: "",
    category: "",
    image: "", // optional cover
    images: [] as string[], // multiple image URLs
    sizes: "",
    printable: false,
  })
  const [newImageUrl, setNewImageUrl] = useState("")

  // Category form state
  const [categoryForm, setCategoryForm] = useState({
    name: "",
    description: "",
    image: "",
  })

  const [slideForm, setSlideForm] = useState({
    title: "",
    subtitle: "",
    description: "",
    image: "",
    buttonText: "Shop Collection",
    buttonVariant: "primary" as "primary" | "secondary",
    sortOrder: 0,
    active: true,
    offers: [] as Array<{
      title: string
      description: string
      type: "bogo" | "bundle" | "discount"
      buyQuantity?: number
      getQuantity?: number
      bundleQuantity?: number
      bundlePrice?: number
      discountPercentage?: number
      discountAmount?: number
      productIds: string[]
      active: boolean
    }>,
  })
  const [productSearch, setProductSearch] = useState("")
  const [newOffer, setNewOffer] = useState({
    title: "",
    description: "",
    type: "discount" as "bogo" | "bundle" | "discount",
    buyQuantity: 1,
    getQuantity: 1,
    bundleQuantity: 3,
    bundlePrice: 999,
    discountPercentage: 0,
    discountAmount: 0,
    productIds: [] as string[],
    active: true,
  })
  const [editingOfferIdx, setEditingOfferIdx] = useState<number | null>(null)

  // Coupon form state
  const [couponForm, setCouponForm] = useState({
    code: "",
    discountType: "percentage" as "percentage" | "fixed",
    discountValue: "",
    maxUses: "",
    minOrderAmount: "",
    maxDiscount: "",
    expiryDate: "",
    description: "",
  })

  // Derived
  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase()
    if (!q) return products
    return products.filter((p) => [p.name, p.category].some((f) => f?.toLowerCase().includes(q)))
  }, [productSearch, products])

  useEffect(() => {
    fetchCategories()
    fetchProducts()
    fetchOrders()
    fetchSlides()
    fetchCoupons()
  }, [])

  // Connection checkers
  const checkConnections = async () => {
    try {
      const healthResponse = await fetch("http://localhost:5000/api/health")
      const healthData = await healthResponse.json()

      const dbResponse = await fetch("http://localhost:5000/api/test-db")
      const dbData = await dbResponse.json()

      setConnectionStatus({
        backend: healthResponse.ok,
        database: dbData.ok && dbData.status === "Connected",
        lastChecked: new Date(),
      })

      // eslint-disable-next-line no-console
      console.log("Connection Status:", {
        backend: healthResponse.ok,
        database: dbData.status,
        health: healthData,
      })
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error("Connection check failed:", error)
      setConnectionStatus({
        backend: false,
        database: false,
        lastChecked: new Date(),
      })
    }
  }

  useEffect(() => {
    checkConnections()
    const interval = setInterval(checkConnections, 30000)
    return () => clearInterval(interval)
  }, [])

  // Fetchers
  const fetchCategories = async () => {
    try {
      const data = await getCategories()
      setCategories(data)
      setBackendConnected(true)
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error("Failed to fetch categories:", error)
      setBackendConnected(false)
      toast({
        title: "Backend Connection Error",
        description: "Failed to connect to backend. Please ensure the server is running.",
        variant: "destructive",
      })
    }
  }

  const fetchProducts = async () => {
    try {
      const data = await getProducts()
      setProducts(data)
      setBackendConnected(true)
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error("Failed to fetch products:", error)
      setBackendConnected(false)
    }
  }

  const fetchOrders = async () => {
    try {
      const data = await getOrders()
      setOrders(data)
      setBackendConnected(true)
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error("Failed to fetch orders:", error)
      setBackendConnected(false)
      toast({
        title: "Backend Connection Error",
        description: "Failed to connect to backend. Please ensure the server is running.",
        variant: "destructive",
      })
    }
  }

  const fetchSlides = async () => {
    try {
      const data = await getCarouselSlides(false)
      setSlides(data)
      setBackendConnected(true)
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error("Failed to fetch slides:", error)
      setBackendConnected(false)
    }
  }

  const fetchCoupons = async () => {
    try {
      const data = await getCoupons()
      setCoupons(data)
      setBackendConnected(true)
    } catch (error) {
      console.error("Failed to fetch coupons:", error)
      setBackendConnected(false)
    }
  }

  // Helpers
  const getStatusColor = (status: string) => {
    switch (status) {
      case "delivered":
        return "bg-green-100 text-green-800"
      case "pending":
        return "bg-yellow-100 text-yellow-800"
      case "shipped":
        return "bg-blue-100 text-blue-800"
      case "processing":
        return "bg-purple-100 text-purple-800"
      case "cancelled":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getImageUrl = (filename: string) => {
    if (!filename) return null
    return `http://localhost:5000/uploads/${filename}`
  }

  // Orders derived stats
  const totalRevenue = orders
    .filter((order) => order.status !== "cancelled")
    .reduce((sum, order) => sum + order.totalAmount, 0)
  const totalOrders = orders.length
  const cancelledOrders = orders.filter((order) => order.status === "cancelled").length
  const pendingOrders = orders.filter((order) => order.status === "pending").length

  // Handlers - Products (no stock)
  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const productData = {
        name: productForm.name,
        description: productForm.description,
        price: Number.parseFloat(productForm.price),
        category: productForm.category,
        image: productForm.image,
        images: productForm.images.filter(Boolean),
        sizes: productForm.sizes
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        printable: productForm.printable,
      }

      // eslint-disable-next-line no-console
      console.log("Sending product data:", productData)

      if (editingProduct) {
        await updateProduct(editingProduct._id, productData)
        toast({ title: "Success", description: "Product updated successfully" })
        setEditingProduct(null)
      } else {
        await createProduct(productData)
        toast({ title: "Success", description: "Product created successfully" })
      }

      setProductForm({
        name: "",
        description: "",
        price: "",
        category: "",
        image: "",
        images: [],
        sizes: "",
        printable: false,
      })
      setNewImageUrl("")
      fetchProducts()
    } catch (error: any) {
      toast({
        title: "Error",
        description: error?.message || "Failed to save product",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleEditProduct = (product: any) => {
    setEditingProduct(product)
    setProductForm({
      name: product.name,
      description: product.description,
      price: String(product.price),
      category: product.category,
      image: product.image || "",
      images: product.images || [],
      sizes: product.sizes?.join(", ") || "",
      printable: product.printable || false,
    })
  }

  const handleCancelProductEdit = () => {
    setEditingProduct(null)
    setProductForm({
      name: "",
      description: "",
      price: "",
      category: "",
      image: "",
      images: [],
      sizes: "",
      printable: false,
    })
    setNewImageUrl("")
  }

  const handleDeleteProduct = async (productId: string) => {
    if (!confirm("Are you sure you want to delete this product?")) return
    try {
      await deleteProduct(productId)
      toast({ title: "Success", description: "Product deleted successfully" })
      fetchProducts()
    } catch (error: any) {
      toast({
        title: "Error",
        description: error?.message || "Failed to delete product",
        variant: "destructive",
      })
    }
  }

  const addImage = () => {
    const url = newImageUrl.trim()
    if (!url) return
    setProductForm((prev) => ({ ...prev, images: [...prev.images, url] }))
    setNewImageUrl("")
  }

  const removeImage = (idx: number) => {
    setProductForm((prev) => ({ ...prev, images: prev.images.filter((_, i) => i !== idx) }))
  }

  // Handlers - Categories
  const handleCategorySubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const categoryData = {
        name: categoryForm.name,
        description: categoryForm.description,
        image: categoryForm.image,
      }

      if (editingCategory) {
        await updateCategory(editingCategory._id, categoryData)
        toast({ title: "Success", description: "Category updated successfully" })
        setEditingCategory(null)
      } else {
        await createCategory(categoryData)
        toast({ title: "Success", description: "Category created successfully" })
      }

      setCategoryForm({ name: "", description: "", image: "" })
      fetchCategories()
    } catch (error: any) {
      toast({
        title: "Error",
        description: error?.message || "Failed to save category",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleEditCategory = (category: Category) => {
    setEditingCategory(category)
    setCategoryForm({
      name: category.name,
      description: category.description,
      image: category.image || "",
    })
  }

  const handleCancelCategoryEdit = () => {
    setEditingCategory(null)
    setCategoryForm({ name: "", description: "" })
  }

  const handleDeleteCategory = async (categoryId: string) => {
    if (!confirm("Are you sure you want to delete this category?")) return
    try {
      await deleteCategory(categoryId)
      toast({ title: "Success", description: "Category deleted successfully" })
      fetchCategories()
    } catch (error: any) {
      toast({
        title: "Error",
        description: error?.message || "Failed to delete category",
        variant: "destructive",
      })
    }
  }

  // Handlers - Orders
  const handleOrderStatusChange = async (orderId: string, newStatus: Order["status"]) => {
    setLoading(true)
    try {
      await updateOrderStatus(orderId, newStatus)
      toast({
        title: "Success",
        description: `Order ${orderId.substring(0, 8)} status updated to ${newStatus}`,
      })
      fetchOrders()
    } catch (error: any) {
      toast({
        title: "Error",
        description: error?.message || "Failed to update order status",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteOrder = async (orderId: string) => {
    setLoading(true)
    try {
      await deleteOrderAdmin(orderId)
      toast({
        title: "Success",
        description: `Order ${orderId.substring(0, 8)} has been permanently deleted`,
      })
      fetchOrders()
    } catch (error: any) {
      toast({
        title: "Error",
        description: error?.message || "Failed to delete order",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  // Handlers - Carousel
  const handleSlideSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const payload = {
        title: slideForm.title,
        subtitle: slideForm.subtitle,
        description: slideForm.description,
        image: slideForm.image,
        buttonText: slideForm.buttonText,
        buttonVariant: slideForm.buttonVariant,
        sortOrder: slideForm.sortOrder,
        active: slideForm.active,
        offers: slideForm.offers.map((offer) => ({
          title: offer.title,
          description: offer.description,
          type: offer.type,
          buyQuantity: offer.buyQuantity,
          getQuantity: offer.getQuantity,
          bundleQuantity: offer.bundleQuantity,
          bundlePrice: offer.bundlePrice,
          discountPercentage: offer.discountPercentage,
          discountAmount: offer.discountAmount,
          productIds: offer.productIds,
          active: offer.active,
        })),
      }

      if (editingSlide) {
        await updateCarouselSlide(editingSlide._id, payload)
        toast({ title: "Success", description: "Slide updated successfully" })
        setEditingSlide(null)
      } else {
        await createCarouselSlide(payload)
        toast({ title: "Success", description: "Slide created successfully" })
      }
      setSlideForm({
        title: "",
        subtitle: "",
        description: "",
        image: "",
        buttonText: "Shop Collection",
        buttonVariant: "primary",
        sortOrder: 0,
        active: true,
        offers: [],
      })
      fetchSlides()
    } catch (error: any) {
      toast({
        title: "Error",
        description: error?.message || "Failed to save slide",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleEditSlide = (slide: CarouselSlide) => {
    setEditingSlide(slide)
    setSlideForm({
      title: slide.title || "",
      subtitle: slide.subtitle || "",
      description: slide.description || "",
      image: slide.image || "",
      buttonText: slide.buttonText || "Shop Collection",
      buttonVariant: (slide.buttonVariant as "primary" | "secondary") || "primary",
      sortOrder: slide.sortOrder || 0,
      active: slide.active ?? true,
      offers: (slide as any).offers || [],
    })
  }

  const handleCancelSlideEdit = () => {
    setEditingSlide(null)
    setSlideForm({
      title: "",
      subtitle: "",
      description: "",
      image: "",
      buttonText: "Shop Collection",
      buttonVariant: "primary",
      sortOrder: 0,
      active: true,
      offers: [],
    })
    setNewOffer({
      title: "",
      description: "",
      type: "discount",
      buyQuantity: 1,
      getQuantity: 1,
      bundleQuantity: 3,
      bundlePrice: 999,
      discountPercentage: 0,
      discountAmount: 0,
      productIds: [],
      active: true,
    })
    setEditingOfferIdx(null)
  }

  const addOffer = () => {
    if (!newOffer.title.trim()) return
    if (newOffer.type === "bogo" && (!newOffer.buyQuantity || !newOffer.getQuantity)) return
    if (newOffer.type === "bundle" && (!newOffer.bundleQuantity || !newOffer.bundlePrice)) return
    if (newOffer.type === "discount" && !newOffer.discountPercentage && !newOffer.discountAmount) return
    if (newOffer.productIds.length === 0) return

    if (editingOfferIdx !== null) {
      const updated = [...slideForm.offers]
      updated[editingOfferIdx] = newOffer
      setSlideForm((prev) => ({ ...prev, offers: updated }))
      setEditingOfferIdx(null)
    } else {
      setSlideForm((prev) => ({ ...prev, offers: [...prev.offers, newOffer] }))
    }
    setNewOffer({
      title: "",
      description: "",
      type: "discount",
      buyQuantity: 1,
      getQuantity: 1,
      bundleQuantity: 3,
      bundlePrice: 999,
      discountPercentage: 0,
      discountAmount: 0,
      productIds: [],
      active: true,
    })
  }

  const editOffer = (idx: number) => {
    setNewOffer(slideForm.offers[idx])
    setEditingOfferIdx(idx)
  }

  const deleteOffer = (idx: number) => {
    setSlideForm((prev) => ({ ...prev, offers: prev.offers.filter((_, i) => i !== idx) }))
  }

  const toggleOfferProduct = (productId: string) => {
    setNewOffer((prev) => {
      const exists = prev.productIds.includes(productId)
      return {
        ...prev,
        productIds: exists ? prev.productIds.filter((x) => x !== productId) : [...prev.productIds, productId],
      }
    })
  }

  const handleCouponSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const couponData = {
        code: couponForm.code.toUpperCase(),
        discountType: couponForm.discountType,
        discountValue: Number.parseFloat(couponForm.discountValue),
        maxUses: couponForm.maxUses ? Number.parseInt(couponForm.maxUses) : null,
        minOrderAmount: couponForm.minOrderAmount ? Number.parseFloat(couponForm.minOrderAmount) : 0,
        maxDiscount: couponForm.maxDiscount ? Number.parseFloat(couponForm.maxDiscount) : null,
        expiryDate: couponForm.expiryDate ? new Date(couponForm.expiryDate) : null,
        description: couponForm.description,
      }

      if (editingCoupon) {
        await updateCoupon(editingCoupon._id, couponData)
        toast({ title: "Success", description: "Coupon updated successfully" })
        setEditingCoupon(null)
      } else {
        await createCoupon(couponData)
        toast({ title: "Success", description: "Coupon created successfully" })
      }

      setCouponForm({
        code: "",
        discountType: "percentage",
        discountValue: "",
        maxUses: "",
        minOrderAmount: "",
        maxDiscount: "",
        expiryDate: "",
        description: "",
      })
      fetchCoupons()
    } catch (error: any) {
      toast({
        title: "Error",
        description: error?.message || "Failed to save coupon",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleEditCoupon = (coupon: any) => {
    setEditingCoupon(coupon)
    setCouponForm({
      code: coupon.code,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue.toString(),
      maxUses: coupon.maxUses ? coupon.maxUses.toString() : "",
      minOrderAmount: coupon.minOrderAmount ? coupon.minOrderAmount.toString() : "",
      maxDiscount: coupon.maxDiscount ? coupon.maxDiscount.toString() : "",
      expiryDate: coupon.expiryDate ? new Date(coupon.expiryDate).toISOString().split("T")[0] : "",
      description: coupon.description || "",
    })
  }

  const handleCancelCouponEdit = () => {
    setEditingCoupon(null)
    setCouponForm({
      code: "",
      discountType: "percentage",
      discountValue: "",
      maxUses: "",
      minOrderAmount: "",
      maxDiscount: "",
      expiryDate: "",
      description: "",
    })
  }

  const handleDeleteCoupon = async (couponId: string) => {
    if (!confirm("Are you sure you want to delete this coupon?")) return
    try {
      await deleteCoupon(couponId)
      toast({ title: "Success", description: "Coupon deleted successfully" })
      fetchCoupons()
    } catch (error: any) {
      toast({
        title: "Error",
        description: error?.message || "Failed to delete coupon",
        variant: "destructive",
      })
    }
  }

  // Handlers - Carousel Deletion
  const handleDeleteSlide = async (slideId: string) => {
    if (!confirm("Are you sure you want to delete this carousel slide?")) return
    try {
      await deleteCarouselSlide(slideId)
      toast({ title: "Success", description: "Slide deleted successfully" })
      fetchSlides()
    } catch (error: any) {
      toast({
        title: "Error",
        description: error?.message || "Failed to delete slide",
        variant: "destructive",
      })
    }
  }

  const handleUpdateSettings = async () => {
    setSettingsLoading(true)
    try {
      await updateSettings({ movingText })
      toast({ title: "Success", description: "Settings updated successfully" })
    } catch (error: any) {
      toast({
        title: "Error",
        description: error?.message || "Failed to update settings",
        variant: "destructive",
      })
    } finally {
      setSettingsLoading(false)
    }
  }

  return (
    <div className="container mx-auto px-4 py-8 dark:bg-gray-950">
      {/* Header + Connection Status */}
      <div className="mb-8">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">Admin Dashboard</h1>
            <p className="text-gray-600 dark:text-gray-400">Manage your e-commerce store</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <div
                className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm ${
                  connectionStatus.backend ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                }`}
              >
                <div className={`w-2 h-2 rounded-full ${connectionStatus.backend ? "bg-green-500" : "bg-red-500"}`} />
                Backend {connectionStatus.backend ? "Connected" : "Disconnected"}
              </div>
              <div
                className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm ${
                  connectionStatus.database ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                }`}
              >
                <div className={`w-2 h-2 rounded-full ${connectionStatus.database ? "bg-green-500" : "bg-red-500"}`} />
                Database {connectionStatus.database ? "Connected" : "Disconnected"}
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                checkConnections()
                fetchCategories()
                fetchProducts()
                fetchOrders()
                fetchSlides()
              }}
              className="dark:border-gray-700 dark:text-white dark:hover:bg-gray-800"
            >
              <RefreshCw className="h-4 w-4 mr-1" />
              Refresh
            </Button>
          </div>
        </div>
      </div>

      <Tabs defaultValue="orders" className="w-full">
        <TabsList className="grid w-full grid-cols-6 dark:bg-gray-900 dark:border-gray-800">
          <TabsTrigger
            value="orders"
            className="flex items-center gap-2 dark:text-gray-400 dark:data-[state=active]:text-white"
          >
            <ShoppingBag className="h-4 w-4" />
            Orders
          </TabsTrigger>
          <TabsTrigger
            value="products"
            className="flex items-center gap-2 dark:text-gray-400 dark:data-[state=active]:text-white"
          >
            <Package className="h-4 w-4" />
            Products
          </TabsTrigger>
          <TabsTrigger
            value="categories"
            className="flex items-center gap-2 dark:text-gray-400 dark:data-[state=active]:text-white"
          >
            <Tags className="h-4 w-4" />
            Categories
          </TabsTrigger>
          <TabsTrigger
            value="coupons"
            className="flex items-center gap-2 dark:text-gray-400 dark:data-[state=active]:text-white"
          >
            <Ticket className="h-4 w-4" />
            Coupons
          </TabsTrigger>
          <TabsTrigger
            value="carousel"
            className="flex items-center gap-2 dark:text-gray-400 dark:data-[state=active]:text-white"
          >
            <Images className="h-4 w-4" />
            Carousel
          </TabsTrigger>
          <TabsTrigger
            value="settings"
            className="flex items-center gap-2 dark:text-gray-400 dark:data-[state=active]:text-white"
          >
            <Settings className="h-4 w-4" />
            Settings
          </TabsTrigger>
        </TabsList>

        {/* ORDERS SECTION */}
        <TabsContent value="orders" className="space-y-6">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="dark:bg-gray-900 dark:border-gray-800">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium dark:text-gray-300">Total Revenue</CardTitle>
                <div className="h-4 w-4 text-green-600">💰</div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">₹{totalRevenue.toFixed(2)}</div>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  From {totalOrders - cancelledOrders} active orders
                </p>
              </CardContent>
            </Card>

            <Card className="dark:bg-gray-900 dark:border-gray-800">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium dark:text-gray-300">Total Orders</CardTitle>
                <div className="h-4 w-4 text-blue-600">📦</div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600">{totalOrders}</div>
                <p className="text-xs text-gray-500 dark:text-gray-400">All time orders</p>
              </CardContent>
            </Card>

            <Card className="dark:bg-gray-900 dark:border-gray-800">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium dark:text-gray-300">Pending Orders</CardTitle>
                <div className="h-4 w-4 text-yellow-600">⏳</div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-yellow-600">{pendingOrders}</div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Awaiting processing</p>
              </CardContent>
            </Card>
          </div>

          {/* Orders Table */}
          <Card className="dark:bg-gray-900 dark:border-gray-800">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="dark:text-white">
                  {showCancelledOnly ? "Cancelled Orders" : "All Orders"}
                  {cancelledOrders > 0 && (
                    <span className="ml-2 text-sm font-normal text-gray-500 dark:text-gray-400">
                      ({showCancelledOnly ? cancelledOrders : totalOrders - cancelledOrders})
                    </span>
                  )}
                </CardTitle>
                {cancelledOrders > 0 && (
                  <Button
                    variant={showCancelledOnly ? "default" : "outline"}
                    size="sm"
                    onClick={() => setShowCancelledOnly(!showCancelledOnly)}
                    className={showCancelledOnly ? "" : "bg-transparent"}
                  >
                    {showCancelledOnly ? "Show Active Orders" : `Show Cancelled (${cancelledOrders})`}
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {orders.length === 0 ? (
                  <p className="text-center text-gray-500 dark:text-gray-400 py-8">
                    {backendConnected ? "No orders yet." : "Connect to backend to view orders"}
                  </p>
                ) : (
                  orders
                    .filter((order) =>
                      showCancelledOnly ? order.status === "cancelled" : order.status !== "cancelled",
                    )
                    .map((order) => (
                      <div
                        key={order._id}
                        className="flex items-center justify-between p-4 border rounded-lg dark:border-gray-700 dark:bg-gray-800"
                      >
                        <div className="flex-1">
                          <div className="flex flex-col gap-1">
                            <p className="font-medium dark:text-white">Order ID: {order._id.substring(0, 8)}...</p>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              Customer:{" "}
                              {order.userId ? (order.userId as any).name || (order.userId as any).email : "N/A"}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-500">
                              {new Date(order.createdAt).toLocaleDateString()}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-500">
                              Items: {order.items.reduce((sum, item) => sum + item.quantity, 0)}
                            </p>

                            {/* Show custom images indicator */}
                            {order.items.some((item) => item.customFrontImage || item.customBackImage) && (
                              <div className="flex items-center gap-1">
                                <ImageIcon className="h-3 w-3 text-blue-500" />
                                <span className="text-xs text-blue-600 dark:text-blue-400">Has Custom Images</span>
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <Select
                            value={order.status}
                            onValueChange={(newStatus: Order["status"]) =>
                              handleOrderStatusChange(order._id, newStatus)
                            }
                            disabled={loading || !backendConnected}
                          >
                            <SelectTrigger
                              className={`w-[180px] ${getStatusColor(order.status)} dark:bg-gray-800 dark:border-gray-700`}
                            >
                              <SelectValue placeholder="Update Status" />
                            </SelectTrigger>
                            <SelectContent className="dark:bg-gray-800 dark:border-gray-700">
                              <SelectItem value="pending">Pending</SelectItem>
                              <SelectItem value="processing">Processing</SelectItem>
                              <SelectItem value="shipped">Shipped</SelectItem>
                              <SelectItem value="delivered">Delivered</SelectItem>
                              <SelectItem value="cancelled">Cancelled</SelectItem>
                            </SelectContent>
                          </Select>
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button
                                variant="outline"
                                size="sm"
                                className="dark:border-gray-700 dark:text-white dark:hover:bg-gray-800 bg-transparent"
                              >
                                <Eye className="h-4 w-4 mr-1" />
                                View
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-2xl max-h-96 overflow-y-auto dark:bg-gray-900 dark:border-gray-800">
                              <DialogHeader>
                                <DialogTitle className="dark:text-white">
                                  Order Details - {order._id.substring(0, 8)}
                                </DialogTitle>
                              </DialogHeader>
                              <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                  <div>
                                    <p className="text-sm font-medium text-gray-600 dark:text-gray-300">Customer</p>
                                    <p className="text-sm dark:text-gray-300">
                                      {order.userId ? (order.userId as any).name || (order.userId as any).email : "N/A"}
                                    </p>
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium text-gray-600 dark:text-gray-300">Status</p>
                                    <p className={`text-sm font-medium ${getStatusColor(order.status)}`}>
                                      {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                                    </p>
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium text-gray-600 dark:text-gray-300">Order Date</p>
                                    <p className="text-sm dark:text-gray-300">
                                      {new Date(order.createdAt).toLocaleDateString()}
                                    </p>
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium text-gray-600 dark:text-gray-300">Total Amount</p>
                                    <p className="text-sm font-bold text-green-600">₹{order.totalAmount.toFixed(2)}</p>
                                  </div>
                                </div>

                                {/* Coupon and Discount Info */}
                                {order.couponCode && (
                                  <div className="bg-blue-50 dark:bg-blue-900 p-3 rounded">
                                    <p className="text-sm font-medium text-gray-600 dark:text-gray-300">
                                      Coupon Applied
                                    </p>
                                    <p className="text-sm dark:text-gray-300">{order.couponCode}</p>
                                    <p className="text-sm text-blue-600 dark:text-blue-400">
                                      Discount: ₹{order.discountAmount?.toFixed(2) || "0.00"}
                                    </p>
                                    {order.originalAmount && (
                                      <p className="text-xs text-gray-500 dark:text-gray-500">
                                        Original: ₹{order.originalAmount.toFixed(2)}
                                      </p>
                                    )}
                                  </div>
                                )}

                                {/* Shipping Address */}
                                <div className="border-t pt-4 dark:border-gray-700">
                                  <p className="text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">
                                    Shipping Address
                                  </p>
                                  <div className="text-sm space-y-1 dark:text-gray-300">
                                    <p>{order.shippingAddress?.fullName}</p>
                                    <p>{order.shippingAddress?.address}</p>
                                    <p>
                                      {order.shippingAddress?.city}, {order.shippingAddress?.state}{" "}
                                      {order.shippingAddress?.zipCode}
                                    </p>
                                    <p>{order.shippingAddress?.country}</p>
                                    <p className="font-medium">Phone: {order.shippingAddress?.phone}</p>
                                  </div>
                                </div>

                                {/* Items */}
                                <div className="border-t pt-4 dark:border-gray-700">
                                  <p className="text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">Items</p>
                                  <div className="space-y-2">
                                    {order.items.map((item, idx) => (
                                      <div key={idx} className="flex justify-between text-sm dark:text-gray-300">
                                        <div>
                                          <p className="font-medium">{item.productId?.name || "Product"}</p>
                                          <p className="text-xs text-gray-500 dark:text-gray-400">
                                            Qty: {item.quantity} × ₹{item.price.toFixed(2)}
                                          </p>
                                          {item.size && (
                                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                              Size: {item.size}
                                            </p>
                                          )}
                                          {(item.customFrontImage || item.customBackImage) && (
                                            <p className="text-xs text-blue-600 dark:text-blue-400">
                                              Has custom images
                                            </p>
                                          )}
                                        </div>
                                        <p className="font-medium">₹{(item.quantity * item.price).toFixed(2)}</p>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              </div>
                              <div className="flex gap-2 mt-4">
                                <Button
                                  variant="destructive"
                                  size="sm"
                                  onClick={() => handleDeleteOrder(order._id)}
                                  disabled={loading}
                                >
                                  <Trash2 className="h-4 w-4 mr-1" />
                                  Delete Order
                                </Button>
                              </div>
                            </DialogContent>
                          </Dialog>
                        </div>
                      </div>
                    ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* PRODUCTS SECTION */}
        <TabsContent value="products" className="space-y-6">
          <Card className="dark:bg-gray-900 dark:border-gray-800">
            <CardHeader>
              <CardTitle className="dark:text-white">
                {editingProduct ? "Edit Product" : "Create New Product"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleProductSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="productName" className="dark:text-gray-300">
                      Product Name
                    </Label>
                    <Input
                      id="productName"
                      placeholder="e.g., Classic T-Shirt"
                      value={productForm.name}
                      onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                      className="dark:bg-gray-800 dark:border-gray-700 dark:text-white"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="productPrice" className="dark:text-gray-300">
                      Price (₹)
                    </Label>
                    <Input
                      id="productPrice"
                      type="number"
                      placeholder="e.g., 499"
                      value={productForm.price}
                      onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                      className="dark:bg-gray-800 dark:border-gray-700 dark:text-white"
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="productDescription" className="dark:text-gray-300">
                    Description
                  </Label>
                  <Textarea
                    id="productDescription"
                    placeholder="Product description..."
                    value={productForm.description}
                    onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                    className="dark:bg-gray-800 dark:border-gray-700 dark:text-white"
                    rows={3}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="productCategory" className="dark:text-gray-300">
                      Category
                    </Label>
                    <Select
                      value={productForm.category}
                      onValueChange={(val) => setProductForm({ ...productForm, category: val })}
                    >
                      <SelectTrigger className="dark:bg-gray-800 dark:border-gray-700 dark:text-white">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent className="dark:bg-gray-800 dark:border-gray-700">
                        {categories.map((cat) => (
                          <SelectItem key={cat._id} value={cat.name} className="dark:text-white">
                            {cat.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="productSizes" className="dark:text-gray-300">
                      Sizes (comma-separated)
                    </Label>
                    <Input
                      id="productSizes"
                      placeholder="e.g., XS, S, M, L, XL"
                      value={productForm.sizes}
                      onChange={(e) => setProductForm({ ...productForm, sizes: e.target.value })}
                      className="dark:bg-gray-800 dark:border-gray-700 dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="productImage" className="dark:text-gray-300">
                    Cover Image URL
                  </Label>
                  <Input
                    id="productImage"
                    placeholder="https://example.com/image.jpg"
                    value={productForm.image}
                    onChange={(e) => setProductForm({ ...productForm, image: e.target.value })}
                    className="dark:bg-gray-800 dark:border-gray-700 dark:text-white"
                  />
                </div>

                <div>
                  <Label className="dark:text-gray-300">Additional Images</Label>
                  <div className="flex gap-2 mb-2">
                    <Input
                      placeholder="Image URL"
                      value={newImageUrl}
                      onChange={(e) => setNewImageUrl(e.target.value)}
                      className="dark:bg-gray-800 dark:border-gray-700 dark:text-white"
                    />
                    <Button
                      type="button"
                      onClick={addImage}
                      variant="outline"
                      className="dark:border-gray-700 dark:text-white dark:hover:bg-gray-800 bg-transparent"
                    >
                      Add
                    </Button>
                  </div>
                  {productForm.images.length > 0 && (
                    <div className="grid grid-cols-4 gap-2">
                      {productForm.images.map((img, idx) => (
                        <div key={idx} className="relative group">
                          <Image
                            src={img || "/placeholder.svg?height=100&width=100&query=product%20image"}
                            alt={`Product ${idx}`}
                            width={100}
                            height={100}
                            className="rounded object-cover"
                          />
                          <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            onClick={() => removeImage(idx)}
                            className="absolute top-1 right-1 opacity-0 group-hover:opacity-100"
                          >
                            ×
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="printable"
                    checked={productForm.printable}
                    onChange={(e) => setProductForm({ ...productForm, printable: e.target.checked })}
                  />
                  <Label htmlFor="printable" className="cursor-pointer dark:text-gray-300">
                    Printable Product (allows custom images)
                  </Label>
                </div>

                {productForm.printable && <div></div>}

                <div className="flex gap-2">
                  <Button type="submit" disabled={loading}>
                    {editingProduct ? "Update Product" : "Create Product"}
                  </Button>
                  {editingProduct && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleCancelProductEdit}
                      className="dark:border-gray-700 dark:text-white dark:hover:bg-gray-800 bg-transparent"
                    >
                      Cancel
                    </Button>
                  )}
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Products List */}
          <Card className="dark:bg-gray-900 dark:border-gray-800">
            <CardHeader>
              <CardTitle className="dark:text-white">Products ({products.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {products.map((product) => (
                  <div
                    key={product._id}
                    className="border rounded-lg p-4 hover:shadow-lg transition dark:border-gray-700 dark:bg-gray-800"
                  >
                    <Image
                      src={product.image || "/placeholder.svg?height=200&width=200&query=product"}
                      alt={product.name}
                      width={200}
                      height={200}
                      className="w-full h-40 object-cover rounded mb-2"
                    />
                    <h3 className="font-semibold text-sm dark:text-white">{product.name}</h3>
                    <p className="text-xs text-gray-600 dark:text-gray-400">{product.category}</p>
                    <p className="text-sm font-bold text-green-600 mt-1">₹{product.price}</p>
                    <div className="flex gap-2 mt-3">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleEditProduct(product)}
                        className="flex-1 dark:border-gray-700 dark:text-white dark:hover:bg-gray-700"
                      >
                        <Edit className="h-3 w-3 mr-1" />
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDeleteProduct(product._id)}
                        className="flex-1"
                      >
                        <Trash2 className="h-3 w-3 mr-1" />
                        Delete
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* CATEGORIES SECTION */}
        <TabsContent value="categories" className="space-y-6">
          <Card className="dark:bg-gray-900 dark:border-gray-800">
            <CardHeader>
              <CardTitle className="dark:text-white">
                {editingCategory ? "Edit Category" : "Create New Category"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCategorySubmit} className="space-y-4">
                <div>
                  <Label htmlFor="categoryName" className="dark:text-gray-300">
                    Category Name
                  </Label>
                  <Input
                    id="categoryName"
                    placeholder="e.g., T-Shirts"
                    value={categoryForm.name}
                    onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                    className="dark:bg-gray-800 dark:border-gray-700 dark:text-white"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="categoryDescription" className="dark:text-gray-300">
                    Description
                  </Label>
                  <Textarea
                    id="categoryDescription"
                    placeholder="Category description..."
                    value={categoryForm.description}
                    onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })}
                    className="dark:bg-gray-800 dark:border-gray-700 dark:text-white"
                    rows={3}
                  />
                </div>

                <div>
                  <Label htmlFor="categoryImage" className="dark:text-gray-300">
                    Image URL
                  </Label>
                  <Input
                    id="categoryImage"
                    placeholder="https://example.com/image.jpg"
                    value={categoryForm.image}
                    onChange={(e) => setCategoryForm({ ...categoryForm, image: e.target.value })}
                    className="dark:bg-gray-800 dark:border-gray-700 dark:text-white"
                  />
                </div>

                <div className="flex gap-2">
                  <Button type="submit" disabled={loading}>
                    {editingCategory ? "Update Category" : "Create Category"}
                  </Button>
                  {editingCategory && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleCancelCategoryEdit}
                      className="dark:border-gray-700 dark:text-white dark:hover:bg-gray-800 bg-transparent"
                    >
                      Cancel
                    </Button>
                  )}
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Categories List */}
          <Card className="dark:bg-gray-900 dark:border-gray-800">
            <CardHeader>
              <CardTitle className="dark:text-white">Categories ({categories.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {categories.map((category) => (
                  <div key={category._id} className="border rounded-lg p-4 dark:border-gray-700 dark:bg-gray-800">
                    {category.image && (
                      <Image
                        src={category.image || "/placeholder.svg"}
                        alt={category.name}
                        width={200}
                        height={150}
                        className="w-full h-32 object-cover rounded mb-2"
                      />
                    )}
                    <h3 className="font-semibold dark:text-white">{category.name}</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{category.description}</p>
                    <div className="flex gap-2 mt-3">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleEditCategory(category)}
                        className="flex-1 dark:border-gray-700 dark:text-white dark:hover:bg-gray-700"
                      >
                        <Edit className="h-3 w-3 mr-1" />
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDeleteCategory(category._id)}
                        className="flex-1"
                      >
                        <Trash2 className="h-3 w-3 mr-1" />
                        Delete
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* COUPONS SECTION */}
        <TabsContent value="coupons" className="space-y-6">
          <Card className="dark:bg-gray-900 dark:border-gray-800">
            <CardHeader>
              <CardTitle className="dark:text-white">{editingCoupon ? "Edit Coupon" : "Create New Coupon"}</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCouponSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="couponCode" className="dark:text-gray-300">
                      Coupon Code
                    </Label>
                    <Input
                      id="couponCode"
                      placeholder="e.g., SAVE20"
                      value={couponForm.code}
                      onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })}
                      className="dark:bg-gray-800 dark:border-gray-700 dark:text-white"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="discountType" className="dark:text-gray-300">
                      Discount Type
                    </Label>
                    <Select
                      value={couponForm.discountType}
                      onValueChange={(val: any) => setCouponForm({ ...couponForm, discountType: val })}
                    >
                      <SelectTrigger className="dark:bg-gray-800 dark:border-gray-700 dark:text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="dark:bg-gray-800 dark:border-gray-700">
                        <SelectItem value="percentage" className="dark:text-white">
                          Percentage (%)
                        </SelectItem>
                        <SelectItem value="fixed" className="dark:text-white">
                          Fixed Amount (₹)
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="discountValue" className="dark:text-gray-300">
                      Discount Value
                    </Label>
                    <Input
                      id="discountValue"
                      type="number"
                      placeholder={couponForm.discountType === "percentage" ? "e.g., 20" : "e.g., 500"}
                      value={couponForm.discountValue}
                      onChange={(e) => setCouponForm({ ...couponForm, discountValue: e.target.value })}
                      className="dark:bg-gray-800 dark:border-gray-700 dark:text-white"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="maxDiscount" className="dark:text-gray-300">
                      Max Discount (₹)
                    </Label>
                    <Input
                      id="maxDiscount"
                      type="number"
                      placeholder="e.g., 1000"
                      value={couponForm.maxDiscount}
                      onChange={(e) => setCouponForm({ ...couponForm, maxDiscount: e.target.value })}
                      className="dark:bg-gray-800 dark:border-gray-700 dark:text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="minOrderAmount" className="dark:text-gray-300">
                      Min Order Amount (₹)
                    </Label>
                    <Input
                      id="minOrderAmount"
                      type="number"
                      placeholder="e.g., 1000"
                      value={couponForm.minOrderAmount}
                      onChange={(e) => setCouponForm({ ...couponForm, minOrderAmount: e.target.value })}
                      className="dark:bg-gray-800 dark:border-gray-700 dark:text-white"
                    />
                  </div>
                  <div>
                    <Label htmlFor="maxUses" className="dark:text-gray-300">
                      Max Uses
                    </Label>
                    <Input
                      id="maxUses"
                      type="number"
                      placeholder="e.g., 100"
                      value={couponForm.maxUses}
                      onChange={(e) => setCouponForm({ ...couponForm, maxUses: e.target.value })}
                      className="dark:bg-gray-800 dark:border-gray-700 dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="expiryDate" className="dark:text-gray-300">
                    Expiry Date
                  </Label>
                  <Input
                    id="expiryDate"
                    type="date"
                    value={couponForm.expiryDate}
                    onChange={(e) => setCouponForm({ ...couponForm, expiryDate: e.target.value })}
                    className="dark:bg-gray-800 dark:border-gray-700 dark:text-white"
                  />
                </div>

                <div>
                  <Label htmlFor="couponDescription" className="dark:text-gray-300">
                    Description
                  </Label>
                  <Input
                    id="couponDescription"
                    placeholder="e.g., Summer Sale - 20% off"
                    value={couponForm.description}
                    onChange={(e) => setCouponForm({ ...couponForm, description: e.target.value })}
                    className="dark:bg-gray-800 dark:border-gray-700 dark:text-white"
                  />
                </div>

                <div className="flex gap-2">
                  <Button type="submit" disabled={loading}>
                    {editingCoupon ? "Update Coupon" : "Create Coupon"}
                  </Button>
                  {editingCoupon && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleCancelCouponEdit}
                      className="dark:border-gray-700 dark:text-white dark:hover:bg-gray-800 bg-transparent"
                    >
                      Cancel
                    </Button>
                  )}
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Coupons List */}
          <Card className="dark:bg-gray-900 dark:border-gray-800">
            <CardHeader>
              <CardTitle className="dark:text-white">ActiveCoupons ({coupons.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {coupons.map((coupon) => (
                  <div
                    key={coupon._id}
                    className="border rounded-lg p-4 flex items-center justify-between dark:border-gray-700 dark:bg-gray-800"
                  >
                    <div className="flex-1">
                      <p className="font-bold text-lg dark:text-white">{coupon.code}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{coupon.description}</p>
                      <div className="flex gap-4 mt-2 text-xs text-gray-500 dark:text-gray-400">
                        <span>
                          {coupon.discountType === "percentage"
                            ? `${coupon.discountValue}% off`
                            : `₹${coupon.discountValue} off`}
                        </span>
                        {coupon.minOrderAmount > 0 && <span>Min: ₹{coupon.minOrderAmount}</span>}
                        {coupon.maxDiscount && <span>Max: ₹{coupon.maxDiscount}</span>}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleEditCoupon(coupon)}
                        className="dark:border-gray-700 dark:text-white dark:hover:bg-gray-700"
                      >
                        <Edit className="h-3 w-3 mr-1" />
                        Edit
                      </Button>
                      <Button size="sm" variant="destructive" onClick={() => handleDeleteCoupon(coupon._id)}>
                        <Trash2 className="h-3 w-3 mr-1" />
                        Delete
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* CAROUSEL SECTION */}
        <TabsContent value="carousel" className="space-y-6">
          <Card className="dark:bg-gray-900 dark:border-gray-800">
            <CardHeader>
              <CardTitle className="dark:text-white">
                {editingSlide ? "Edit Carousel Slide" : "Create New Carousel Slide"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSlideSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="slideImage" className="dark:text-gray-300">
                    Image URL
                  </Label>
                  <Input
                    id="slideImage"
                    placeholder="https://example.com/image.jpg"
                    value={slideForm.image}
                    onChange={(e) => setSlideForm({ ...slideForm, image: e.target.value })}
                    className="dark:bg-gray-800 dark:border-gray-700 dark:text-white"
                    required
                  />
                  {slideForm.image && (
                    <div className="mt-2 relative w-full h-40 rounded overflow-hidden border dark:border-gray-700">
                      <Image
                        src={slideForm.image || "/placeholder.svg"}
                        alt="Slide preview"
                        fill
                        className="object-cover"
                      />
                    </div>
                  )}
                </div>

                <Button type="submit" className="w-full dark:bg-gray-800 dark:text-white dark:hover:bg-gray-700">
                  {editingSlide ? "Update Slide" : "Add Slide"}
                </Button>
              </form>

              {/* Slides List */}
              <div className="mt-8">
                <h3 className="text-lg font-semibold mb-4 dark:text-white">Carousel Slides</h3>
                <div className="grid grid-cols-3 gap-4">
                  {slides.map((slide) => (
                    <div key={slide._id} className="relative group">
                      <div className="relative w-full h-32 rounded overflow-hidden border dark:border-gray-700">
                        <Image
                          src={slide.image || "/placeholder.svg"}
                          alt={slide.title}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all rounded flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEditSlide(slide)}
                          className="dark:border-gray-600 dark:text-white dark:hover:bg-gray-700"
                        >
                          Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleDeleteSlide(slide._id)}
                          className="dark:bg-red-900 dark:hover:bg-red-800"
                        >
                          Delete
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="space-y-6">
          <Card className="dark:bg-gray-900 dark:border-gray-800">
            <CardHeader>
              <CardTitle className="dark:text-white">Moving Text Bar</CardTitle>
              <CardDescription className="dark:text-gray-400">
                Edit the text that appears in the moving text bar below the navbar
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="moving-text" className="dark:text-gray-300">
                  Text Content
                </Label>
                <Textarea
                  id="moving-text"
                  value={movingText}
                  onChange={(e) => setMovingText(e.target.value)}
                  placeholder="Enter the text for the moving bar..."
                  className="w-full p-3 border rounded-lg dark:bg-gray-800 dark:border-gray-700 dark:text-white mt-2"
                  rows={4}
                />
              </div>
              <Button
                onClick={handleUpdateSettings}
                disabled={settingsLoading}
                className="dark:bg-blue-600 dark:hover:bg-blue-700"
              >
                {settingsLoading ? "Saving..." : "Save Settings"}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
