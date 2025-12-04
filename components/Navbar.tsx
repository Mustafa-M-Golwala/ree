"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import {
  ShoppingCart,
  User,
  X,
  Search,
  Menu,
  Home,
  Package,
  Tags,
  ShoppingBag,
  Info,
  Settings,
  Heart,
  Moon,
  Sun,
} from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"
import { useCart } from "@/contexts/CartContext"
import { useFavorites } from "@/contexts/FavoritesContext"
import { useTheme } from "@/contexts/ThemeContext"
import LoginModal from "./LoginModal"
import RegisterModal from "./RegisterModal"
import Image from "next/image"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"

export default function Navbar() {
  const [showLogin, setShowLogin] = useState(false)
  const [showRegister, setShowRegister] = useState(false)
  const [showMobileMenu, setShowMobileMenu] = useState(false)
  const [showSidebar, setShowSidebar] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [mobileSearchTerm, setMobileSearchTerm] = useState("")
  const { user, logout, loading } = useAuth()
  const { items, removeFromCart, updateQuantity, getTotalPrice } = useCart()
  const { favorites } = useFavorites()
  const { theme, toggleTheme } = useTheme()
  const router = useRouter()

  const cartItemCount = items.reduce((total, item) => total + item.quantity, 0)

  // Handle search functionality
  const handleSearch = (query: string) => {
    if (query.trim()) {
      router.push(`/products?search=${encodeURIComponent(query.trim())}`)
      setShowMobileMenu(false)
      setShowSidebar(false)
    }
  }

  // Handle desktop search form submission
  const handleDesktopSearch = (e: React.FormEvent) => {
    e.preventDefault()
    handleSearch(searchTerm)
  }

  // Handle mobile search form submission
  const handleMobileSearch = (e: React.FormEvent) => {
    e.preventDefault()
    handleSearch(mobileSearchTerm)
  }

  // Handle Enter key press for desktop search
  const handleDesktopKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault()
      handleSearch(searchTerm)
    }
  }

  // Handle Enter key press for mobile search
  const handleMobileKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault()
      handleSearch(mobileSearchTerm)
    }
  }

  // Navigation items for sidebar
  const navigationItems = [
    { name: "Home", href: "/", icon: Home },
    { name: "Products", href: "/products", icon: Package },
    { name: "Categories", href: "/categories", icon: Tags },
    { name: "Orders", href: "/orders", icon: ShoppingBag },
    { name: "Favorites", href: "/favorites", icon: Heart, badge: favorites.length },
    { name: "About Us", href: "/about", icon: Info },
  ]

  // Handle navigation and close sidebar
  const handleNavigation = (href: string) => {
    setShowSidebar(false)
    router.push(href)
  }

  // Handle cart click - show login modal if not logged in
  const handleCartClick = () => {
    if (!user) {
      setShowLogin(true)
      return
    }
  }

  return (
    <nav className="bg-white dark:bg-slate-950 shadow-md border-b dark:border-slate-800 sticky top-0 z-50 transition-colors">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          {/* Left side - Sidebar trigger and Logo */}
          <div className="flex items-center space-x-4">
            {/* Sidebar Trigger */}
            <Sheet open={showSidebar} onOpenChange={setShowSidebar}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="sm" className="p-2">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-80 p-0 bg-white dark:bg-slate-950 dark:border-slate-800">
                <div className="flex flex-col h-full">
                  <SheetHeader className="p-6 pb-4 border-b dark:border-slate-800">
                    <SheetTitle className="flex items-center space-x-2 text-left">
                      <Image
                        src={theme === "light" ? "/logo1.png" : "/logo2.png"}
                        alt="R Logo"
                        width={32}
                        height={32}
                      />
                      <span className="text-2xl font-bold">Ree</span>
                    </SheetTitle>
                  </SheetHeader>

                  <div className="flex-1 overflow-y-auto">
                    {/* Search in Sidebar */}
                    <div className="p-6 pb-4">
                      <form
                        onSubmit={(e) => {
                          e.preventDefault()
                          const formData = new FormData(e.currentTarget)
                          const query = formData.get("sidebarSearch") as string
                          handleSearch(query)
                        }}
                      >
                        <div className="relative">
                          <Input
                            name="sidebarSearch"
                            type="search"
                            placeholder="Search products..."
                            className="pl-10 pr-4 py-2 dark:bg-slate-900 dark:text-white dark:border-slate-700"
                          />
                          <button
                            type="submit"
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                          >
                            <Search className="h-4 w-4" />
                          </button>
                        </div>
                      </form>
                    </div>

                    <Separator className="dark:bg-slate-800" />

                    {/* Navigation Links */}
                    <div className="p-6 pt-4">
                      <nav className="space-y-2">
                        {navigationItems.map((item) => (
                          <button
                            key={item.name}
                            onClick={() => handleNavigation(item.href)}
                            className="flex items-center justify-between w-full p-3 rounded-lg text-left hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors group"
                          >
                            <div className="flex items-center space-x-3">
                              <item.icon
                                className={`h-5 w-5 text-gray-600 dark:text-gray-400 group-hover:text-gray-900 dark:group-hover:text-gray-200 ${item.name === "Favorites" ? "text-red-500 group-hover:text-red-600" : ""}`}
                              />
                              <span className="text-gray-700 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-white font-medium">
                                {item.name}
                              </span>
                            </div>
                            {item.badge !== undefined && item.badge > 0 && (
                              <span className="bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                                {item.badge}
                              </span>
                            )}
                          </button>
                        ))}
                      </nav>
                    </div>

                    <Separator className="dark:bg-slate-800" />

                    <div className="p-6">
                      <button
                        onClick={toggleTheme}
                        className="flex items-center justify-between w-full p-3 rounded-lg bg-gray-100 dark:bg-slate-800 hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors mb-4"
                      >
                        <span className="font-medium text-gray-700 dark:text-gray-300">
                          {theme === "light" ? "Dark Mode" : "Light Mode"}
                        </span>
                        {theme === "light" ? (
                          <Moon className="h-5 w-5 text-gray-600 dark:text-gray-400" />
                        ) : (
                          <Sun className="h-5 w-5 text-yellow-500" />
                        )}
                      </button>
                    </div>

                    <Separator className="dark:bg-slate-800" />

                    {/* User Section */}
                    <div className="p-6">
                      {!loading && user ? (
                        <div className="space-y-4">
                          <div className="flex items-center space-x-3 p-3 bg-gray-50 dark:bg-slate-800 rounded-lg">
                            <div className="w-10 h-10 bg-gray-300 dark:bg-slate-700 rounded-full flex items-center justify-center">
                              <User className="h-5 w-5 text-gray-600 dark:text-gray-400" />
                            </div>
                            <div className="flex-1">
                              <p className="font-medium text-gray-900 dark:text-white">{user.name}</p>
                              <p className="text-sm text-gray-500 dark:text-gray-400 capitalize">{user.role}</p>
                            </div>
                          </div>

                          {/* Admin Panel Link */}
                          {user.role === "admin" && (
                            <button
                              onClick={() => handleNavigation("/admin")}
                              className="flex items-center space-x-3 w-full p-3 rounded-lg text-left hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors group border border-blue-200 dark:border-blue-800"
                            >
                              <Settings className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                              <span className="text-blue-700 dark:text-blue-400 font-medium">Admin Panel</span>
                            </button>
                          )}

                          <Button
                            variant="outline"
                            onClick={() => {
                              logout()
                              setShowSidebar(false)
                            }}
                            className="w-full justify-start text-red-600 dark:text-red-400 border-red-200 dark:border-red-800 hover:bg-red-50 dark:hover:bg-red-900/20"
                          >
                            Logout
                          </Button>
                        </div>
                      ) : !loading ? (
                        <div className="space-y-3">
                          <Button
                            onClick={() => {
                              setShowLogin(true)
                              setShowSidebar(false)
                            }}
                            variant="outline"
                            className="w-full justify-start dark:border-slate-700 dark:hover:bg-slate-800"
                          >
                            <User className="h-4 w-4 mr-2" />
                            Login
                          </Button>
                          <Button
                            onClick={() => {
                              setShowRegister(true)
                              setShowSidebar(false)
                            }}
                            className="w-full dark:bg-blue-600 dark:hover:bg-blue-700"
                          >
                            Register
                          </Button>
                        </div>
                      ) : (
                        <div className="text-center text-gray-500 dark:text-gray-400">Loading...</div>
                      )}
                    </div>
                  </div>
                </div>
              </SheetContent>
            </Sheet>

            {/* Logo */}
            <Link
              href="/"
              className="flex items-center space-x-2 text-2xl font-bold text-gray-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
            >
              <Image src={theme === "light" ? "/logo1.png" : "/logo2.png"} alt="R Logo" width={32} height={32} />
              <span>Ree</span>
            </Link>
          </div>

          {/* Center - Desktop Navigation (Hidden on mobile) */}
          <div className="hidden lg:flex items-center space-x-6">
            <Link
              href="/"
              className="text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
            >
              Home
            </Link>
            <Link
              href="/categories"
              className="text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
            >
              Categories
            </Link>
            <Link
              href="/products"
              className="text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
            >
              Products
            </Link>
            <Link
              href="/favorites"
              className="text-gray-700 dark:text-gray-300 hover:text-red-600 dark:hover:text-red-400 transition-colors flex items-center gap-1"
            >
              <Heart className="h-4 w-4" />
              Favorites
              {favorites.length > 0 && (
                <span className="bg-red-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
                  {favorites.length}
                </span>
              )}
            </Link>
          </div>

          {/* Right side - Search and Actions */}
          <div className="flex items-center space-x-4">
            {/* Desktop Search Bar */}
            <div className="relative flex-1 max-w-xs mx-4 hidden md:block">
              <form onSubmit={handleDesktopSearch}>
                <Input
                  type="search"
                  placeholder="Search products..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyPress={handleDesktopKeyPress}
                  className="pl-10 pr-4 py-2 rounded-md border border-gray-300 dark:border-slate-700 dark:bg-slate-900 dark:text-white focus:ring-blue-500 focus:border-blue-500"
                />
                <button
                  type="submit"
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                >
                  <Search className="h-4 w-4" />
                </button>
              </form>
            </div>

            {/* Mobile Menu Button (only for very small screens) */}
            <Button variant="ghost" size="sm" className="md:hidden" onClick={() => setShowMobileMenu(!showMobileMenu)}>
              <Search className="h-5 w-5" />
            </Button>

            {/* Cart Sheet */}
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="sm" className="relative" onClick={handleCartClick}>
                  <ShoppingCart className="h-5 w-5" />
                  {user && cartItemCount > 0 && (
                    <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                      {cartItemCount}
                    </span>
                  )}
                </Button>
              </SheetTrigger>
              <SheetContent className="dark:bg-slate-950 dark:border-slate-800">
                <SheetHeader>
                  <SheetTitle className="dark:text-white">
                    {user ? `Shopping Cart (${cartItemCount} items)` : "Please Login"}
                  </SheetTitle>
                </SheetHeader>
                <div className="mt-6 space-y-4">
                  {!user ? (
                    <div className="text-center py-8">
                      <p className="text-gray-500 dark:text-gray-400 mb-4">Please login to view your cart</p>
                      <Button onClick={() => setShowLogin(true)}>Login</Button>
                    </div>
                  ) : items.length === 0 ? (
                    <p className="text-gray-500 dark:text-gray-400 text-center py-8">Your cart is empty</p>
                  ) : (
                    <>
                      {items.map((item) => (
                        <div
                          key={`${item._id}-${item.selectedSize || "no-size"}`}
                          className="flex items-center space-x-3 p-3 border dark:border-slate-700 rounded-lg dark:bg-slate-900"
                        >
                          <Image
                            src={item.image || "/placeholder.svg?height=60&width=60"}
                            alt={item.name}
                            width={60}
                            height={60}
                            className="rounded object-cover"
                          />
                          <div className="flex-1">
                            <h4 className="font-medium text-sm dark:text-white">{item.name}</h4>
                            {item.selectedSize && (
                              <p className="text-xs text-gray-500 dark:text-gray-400">Size: {item.selectedSize}</p>
                            )}
                            <p className="text-green-600 dark:text-green-400 font-bold">₹{item.price.toFixed(2)}</p>
                            <div className="flex items-center space-x-2 mt-1">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => updateQuantity(item._id, item.quantity - 1, item.selectedSize)}
                                className="h-6 w-6 p-0 dark:border-slate-700 dark:hover:bg-slate-800"
                              >
                                -
                              </Button>
                              <span className="text-sm dark:text-white">{item.quantity}</span>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => updateQuantity(item._id, item.quantity + 1, item.selectedSize)}
                                className="h-6 w-6 p-0 dark:border-slate-700 dark:hover:bg-slate-800"
                              >
                                +
                              </Button>
                            </div>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeFromCart(item._id, item.selectedSize)}
                            className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                      <div className="border-t dark:border-slate-700 pt-4">
                        <div className="flex justify-between items-center mb-4">
                          <span className="font-bold dark:text-white">Total: ₹{getTotalPrice().toFixed(2)}</span>
                        </div>
                        <Link href="/checkout" passHref>
                          <Button className="w-full" size="lg">
                            Checkout
                          </Button>
                        </Link>
                      </div>
                    </>
                  )}
                </div>
              </SheetContent>
            </Sheet>

            {/* User Authentication - Simplified for desktop */}
            {!loading && user ? (
              <div className="hidden md:flex items-center space-x-2">
                <span className="text-sm text-gray-700 dark:text-gray-300">Hello, {user.name}</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={logout}
                  className="text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300"
                >
                  Logout
                </Button>
              </div>
            ) : !loading ? (
              <div className="hidden md:flex items-center space-x-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowLogin(true)}
                  className="dark:text-gray-300 dark:hover:bg-slate-800"
                >
                  <User className="h-4 w-4 mr-1" />
                  Login
                </Button>
                <Button
                  size="sm"
                  onClick={() => setShowRegister(true)}
                  className="dark:bg-blue-600 dark:hover:bg-blue-700"
                >
                  Register
                </Button>
              </div>
            ) : (
              <div className="hidden md:block text-sm text-gray-500 dark:text-gray-400">Loading...</div>
            )}
          </div>
        </div>

        {/* Mobile Search Menu */}
        {showMobileMenu && (
          <div className="md:hidden border-t dark:border-slate-800 bg-white dark:bg-slate-950 py-4">
            <div className="px-4">
              <form onSubmit={handleMobileSearch} className="relative">
                <Input
                  type="search"
                  placeholder="Search products..."
                  value={mobileSearchTerm}
                  onChange={(e) => setMobileSearchTerm(e.target.value)}
                  onKeyPress={handleMobileKeyPress}
                  className="w-full pl-10 dark:bg-slate-900 dark:text-white dark:border-slate-700"
                />
                <button
                  type="submit"
                  className="absolute left-7 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                >
                  <Search className="h-4 w-4" />
                </button>
              </form>
            </div>
          </div>
        )}
      </div>

      <LoginModal
        isOpen={showLogin}
        onClose={() => setShowLogin(false)}
        onSwitchToRegister={() => {
          setShowLogin(false)
          setShowRegister(true)
        }}
      />

      <RegisterModal
        isOpen={showRegister}
        onClose={() => setShowRegister(false)}
        onSwitchToLogin={() => {
          setShowRegister(false)
          setShowLogin(true)
        }}
      />
    </nav>
  )
}
