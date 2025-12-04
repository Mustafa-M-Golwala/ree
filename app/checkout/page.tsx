"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useCart } from "@/contexts/CartContext"
import { useAuth } from "@/contexts/AuthContext"
import { useToast } from "@/hooks/use-toast"
import { createOrderWithImages, createOrder, validateCoupon, getCarouselSlides } from "@/lib/api"
import type { CarouselSlide } from "@/lib/types"

export default function CheckoutPage() {
  const { items, getTotalPrice, clearCart } = useCart()
  const { user } = useAuth()
  const router = useRouter()
  const { toast } = useToast()

  const [loading, setLoading] = useState(false)
  const [couponCode, setCouponCode] = useState("")
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null)
  const [couponLoading, setCouponLoading] = useState(false)
  const [couponError, setCouponError] = useState("")
  const [bogoDiscount, setBogoDiscount] = useState(0)
  const [appliedOffers, setAppliedOffers] = useState<any[]>([])

  const [shippingAddress, setShippingAddress] = useState({
    fullName: "",
    address: "",
    city: "",
    state: "",
    zipCode: "",
    country: "United States",
    phone: "",
  })

  useEffect(() => {
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please login to place an order.",
        variant: "destructive",
      })
      router.push("/")
      return
    }

    if (items.length === 0) {
      toast({
        title: "Empty Cart",
        description: "Your cart is empty. Add some items first.",
        variant: "destructive",
      })
      router.push("/")
      return
    }
  }, [user, items, router, toast])

  useEffect(() => {
    const checkBogoOffers = async () => {
      try {
        const slides = await getCarouselSlides(false, true)
        let totalBogoDiscount = 0
        let totalBundleDiscount = 0
        const matchedOffers: any[] = []

        if (Array.isArray(slides)) {
          slides.forEach((slide: CarouselSlide) => {
            if (slide.offers && Array.isArray(slide.offers)) {
              slide.offers.forEach((offer: any) => {
                if (offer.active) {
                  // Check if cart has products from this offer
                  const offerProductIds = offer.productIds || []
                  const cartItemsInOffer = items.filter((item) => offerProductIds.includes(item._id))

                  if (cartItemsInOffer.length > 0) {
                    const totalQty = cartItemsInOffer.reduce((sum, item) => sum + item.quantity, 0)

                    if (offer.type === "BUNDLE") {
                      const bundleSize = offer.bundleQuantity || 1
                      const bundlePrice = offer.bundlePrice || 0
                      const numBundles = Math.floor(totalQty / bundleSize)

                      if (numBundles > 0) {
                        // Calculate original price for bundled items
                        const originalBundlePrice =
                          (cartItemsInOffer.reduce((sum, item) => sum + item.price * item.quantity, 0) /
                            cartItemsInOffer.reduce((sum, item) => sum + item.quantity, 0)) *
                          bundleSize *
                          numBundles
                        const discount = originalBundlePrice - bundlePrice * numBundles
                        totalBundleDiscount += discount
                        matchedOffers.push({
                          title: offer.title,
                          discount,
                          bundleSize,
                          bundlePrice,
                          numBundles,
                        })
                      }
                    } else if (offer.type === "BOGO") {
                      const buyQty = offer.buyQuantity || 1
                      const getQty = offer.getQuantity || 1

                      // Calculate how many free items
                      const freeItems = Math.floor(totalQty / (buyQty + getQty)) * getQty
                      if (freeItems > 0) {
                        // Calculate discount based on average price of items in offer
                        const avgPrice =
                          cartItemsInOffer.reduce((sum, item) => sum + item.price * item.quantity, 0) /
                          cartItemsInOffer.reduce((sum, item) => sum + item.quantity, 0)
                        const discount = freeItems * avgPrice
                        totalBogoDiscount += discount
                        matchedOffers.push({
                          title: offer.title,
                          discount,
                          freeItems,
                        })
                      }
                    }
                  }
                }
              })
            }
          })
        }

        setBogoDiscount(totalBogoDiscount + totalBundleDiscount)
        setAppliedOffers(matchedOffers)
      } catch (error) {
        console.warn("Failed to check offers:", error)
      }
    }

    checkBogoOffers()
  }, [items])

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) {
      setCouponError("Please enter a coupon code")
      return
    }

    setCouponLoading(true)
    setCouponError("")

    try {
      const result = await validateCoupon(couponCode, getTotalPrice())
      setAppliedCoupon(result)
      toast({
        title: "Coupon Applied!",
        description: `Discount: ₹${result.discount.toFixed(2)}`,
      })
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Invalid coupon code"
      setCouponError(errorMessage)
      toast({
        title: "Coupon Error",
        description: errorMessage,
        variant: "destructive",
      })
    } finally {
      setCouponLoading(false)
    }
  }

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null)
    setCouponCode("")
    setCouponError("")
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      console.log("🚀 Starting checkout process...")
      console.log("User:", user)
      console.log("Cart items:", items)

      // Validate shipping address
      const requiredFields = ["fullName", "address", "city", "state", "zipCode", "phone"]
      for (const field of requiredFields) {
        if (!shippingAddress[field as keyof typeof shippingAddress]) {
          throw new Error(`${field} is required`)
        }
      }

      // Prepare order items with proper structure
      const orderItems = items.map((item) => ({
        productId: item._id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        size: item.selectedSize || undefined,
        image: item.image,
      }))

      console.log("📦 Order items prepared:", orderItems)

      // Check if there are any custom images
      const hasCustomImages = items.some((item) => item.customFrontImage || item.customBackImage)
      console.log("🖼️ Has custom images:", hasCustomImages)

      let totalAmount = getTotalPrice()
      let totalDiscount = bogoDiscount

      if (appliedCoupon) {
        totalDiscount += appliedCoupon.discount
        totalAmount = appliedCoupon.finalAmount - bogoDiscount
      } else {
        totalAmount = getTotalPrice() - bogoDiscount
      }

      const orderData = {
        items: orderItems,
        shippingAddress,
        paymentMethod: "card",
        orderNotes: "",
        couponCode: appliedCoupon ? appliedCoupon.coupon.code : undefined,
        discountAmount: totalDiscount,
        originalAmount: getTotalPrice(),
        totalAmount: Math.max(totalAmount, 0),
      }

      console.log("📋 Final order data:", orderData)

      let orderResponse
      if (hasCustomImages) {
        // Prepare custom images with correct field names
        const customImages: { [key: string]: File[] } = {
          customFrontImage: [],
          customBackImage: [],
        }

        items.forEach((item) => {
          if (item.customFrontImage && item.customFrontImage.size > 0) {
            customImages.customFrontImage.push(item.customFrontImage)
          } else {
            // Add empty file placeholder to maintain order
            customImages.customFrontImage.push(new File([], ""))
          }

          if (item.customBackImage && item.customBackImage.size > 0) {
            customImages.customBackImage.push(item.customBackImage)
          } else {
            // Add empty file placeholder to maintain order
            customImages.customBackImage.push(new File([], ""))
          }
        })

        console.log("📤 Creating order with images...")
        orderResponse = await createOrderWithImages(orderData, customImages)
      } else {
        console.log("📤 Creating regular order...")
        orderResponse = await createOrder(orderData)
      }

      console.log("✅ Order response received:", orderResponse)

      // Extract order from response - handle different response formats
      const createdOrder = orderResponse.order || orderResponse

      console.log("📋 Created order:", createdOrder)

      // Validate order response
      if (!createdOrder) {
        console.error("❌ No order in response")
        throw new Error("No order data received from server")
      }

      if (!createdOrder._id) {
        console.error("❌ No order ID in response:", createdOrder)
        throw new Error("Order was created but no ID was returned")
      }

      console.log("🎉 Order created successfully with ID:", createdOrder._id)

      // Clear cart after successful order
      clearCart()

      const orderIdShort = createdOrder._id.substring(0, 8)

      toast({
        title: "Order Placed Successfully!",
        description: `Order #${orderIdShort} has been created.`,
      })

      // Redirect to order details page
      router.push(`/orders/${createdOrder._id}`)
    } catch (error) {
      console.error("❌ Checkout error:", error)

      let errorMessage = "Failed to place order"
      if (error instanceof Error) {
        errorMessage = error.message
      }

      toast({
        title: "Order Failed",
        description: errorMessage,
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  // Show loading or redirect if conditions not met
  if (!user || items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Redirecting...</h1>
          <p>Please wait while we redirect you.</p>
        </div>
      </div>
    )
  }

  const subtotal = getTotalPrice()
  const discount = bogoDiscount + (appliedCoupon ? appliedCoupon.discount : 0)
  const finalTotal = Math.max(subtotal - discount, 0)

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Order Summary */}
        <Card>
          <CardHeader>
            <CardTitle>Order Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {items.map((item, index) => (
                <div
                  key={`${item._id}-${item.selectedSize}-${index}`}
                  className="flex items-center space-x-4 p-4 border rounded"
                >
                  <Image
                    src={item.image || "/placeholder.svg?height=80&width=80"}
                    alt={item.name}
                    width={80}
                    height={80}
                    className="rounded object-cover"
                  />
                  <div className="flex-1">
                    <h3 className="font-semibold">{item.name}</h3>
                    {item.selectedSize && <p className="text-sm text-gray-600">Size: {item.selectedSize}</p>}
                    <p className="text-sm text-gray-600">Quantity: {item.quantity}</p>
                    <p className="font-semibold">₹{(item.price * item.quantity).toFixed(2)}</p>

                    {/* Show custom images if any */}
                    {(item.customFrontImage || item.customBackImage) && (
                      <div className="mt-2">
                        <p className="text-xs text-gray-500 mb-1">Custom Images:</p>
                        <div className="flex space-x-2">
                          {item.customFrontImage && (
                            <div className="text-center">
                              <Image
                                src={URL.createObjectURL(item.customFrontImage) || "/placeholder.svg"}
                                alt="Custom front"
                                width={40}
                                height={40}
                                className="rounded object-cover"
                              />
                              <p className="text-xs text-gray-500">Front</p>
                            </div>
                          )}
                          {item.customBackImage && (
                            <div className="text-center">
                              <Image
                                src={URL.createObjectURL(item.customBackImage) || "/placeholder.svg"}
                                alt="Custom back"
                                width={40}
                                height={40}
                                className="rounded object-cover"
                              />
                              <p className="text-xs text-gray-500">Back</p>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}

              <div className="border-t pt-4 space-y-3">
                {appliedOffers.length > 0 && (
                  <div className="bg-green-50 p-3 rounded border border-green-200">
                    <p className="font-semibold text-green-800 mb-2">Active Offers:</p>
                    {appliedOffers.map((offer, idx) => (
                      <p key={idx} className="text-sm text-green-700">
                        ✓ {offer.title} - Save ₹{offer.discount.toFixed(2)}
                      </p>
                    ))}
                  </div>
                )}

                {!appliedCoupon ? (
                  <div className="space-y-2">
                    <Label htmlFor="coupon">Apply Coupon Code</Label>
                    <div className="flex gap-2">
                      <Input
                        id="coupon"
                        type="text"
                        placeholder="Enter coupon code"
                        value={couponCode}
                        onChange={(e) => {
                          setCouponCode(e.target.value.toUpperCase())
                          setCouponError("")
                        }}
                        disabled={couponLoading}
                      />
                      <Button
                        type="button"
                        onClick={handleApplyCoupon}
                        disabled={couponLoading || !couponCode.trim()}
                        className="shrink-0"
                      >
                        {couponLoading ? "..." : "Apply"}
                      </Button>
                    </div>
                    {couponError && <p className="text-sm text-red-600">{couponError}</p>}
                  </div>
                ) : (
                  <div className="bg-green-50 p-3 rounded border border-green-200">
                    <div className="flex items-center justify-between mb-2">
                      <p className="font-semibold text-green-800">✓ Coupon Applied</p>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={handleRemoveCoupon}
                        className="h-6 px-2 text-xs"
                      >
                        Remove
                      </Button>
                    </div>
                    <p className="text-sm text-green-700">{appliedCoupon.coupon.code}</p>
                  </div>
                )}
              </div>

              <div className="border-t pt-4 space-y-2">
                <div className="flex justify-between items-center">
                  <span>Subtotal:</span>
                  <span>₹{subtotal.toFixed(2)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between items-center text-green-600">
                    <span>Discount:</span>
                    <span>-₹{discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between items-center text-lg font-bold border-t pt-2">
                  <span>Total:</span>
                  <span className={discount > 0 ? "text-green-600" : ""}>₹{finalTotal.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Shipping Form */}
        <Card>
          <CardHeader>
            <CardTitle>Shipping Information</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="fullName">Full Name *</Label>
                <Input
                  id="fullName"
                  type="text"
                  value={shippingAddress.fullName}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, fullName: e.target.value })}
                  required
                  placeholder="Enter your full name"
                />
              </div>

              <div>
                <Label htmlFor="address">Street Address *</Label>
                <Input
                  id="address"
                  type="text"
                  value={shippingAddress.address}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, address: e.target.value })}
                  required
                  placeholder="Enter your street address"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="city">City *</Label>
                  <Input
                    id="city"
                    type="text"
                    value={shippingAddress.city}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, city: e.target.value })}
                    required
                    placeholder="Enter city"
                  />
                </div>
                <div>
                  <Label htmlFor="state">State *</Label>
                  <Input
                    id="state"
                    type="text"
                    value={shippingAddress.state}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, state: e.target.value })}
                    required
                    placeholder="Enter state"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="zipCode">ZIP Code *</Label>
                  <Input
                    id="zipCode"
                    type="text"
                    value={shippingAddress.zipCode}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, zipCode: e.target.value })}
                    required
                    placeholder="Enter ZIP code"
                  />
                </div>
                <div>
                  <Label htmlFor="country">Country *</Label>
                  <Input
                    id="country"
                    type="text"
                    value={shippingAddress.country}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, country: e.target.value })}
                    required
                    placeholder="Enter country"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="phone">Phone Number *</Label>
                <Input
                  id="phone"
                  type="tel"
                  value={shippingAddress.phone}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, phone: e.target.value })}
                  required
                  placeholder="Enter your phone number"
                />
              </div>

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Processing..." : `Place Order - ₹${finalTotal.toFixed(2)}`}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
