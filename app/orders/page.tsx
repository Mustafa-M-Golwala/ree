"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/contexts/AuthContext"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { getUserOrders, cancelOrder, deleteOrder } from "@/lib/api"
import type { Order } from "@/lib/types"
import OrderProgressTracker from "@/components/OrderProgressTracker"
import {
  Package,
  Calendar,
  CreditCard,
  MapPin,
  Eye,
  Truck,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  Trash2,
} from "lucide-react"
import Image from "next/image"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

export default function OrdersPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const { toast } = useToast()
  const [orders, setOrders] = useState<Order[]>([])
  const [ordersLoading, setOrdersLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [cancellingOrder, setCancellingOrder] = useState<string | null>(null)
  const [deletingOrder, setDeletingOrder] = useState<string | null>(null)

  useEffect(() => {
    if (!loading && !user) {
      toast({
        title: "Login Required",
        description: "Please log in to view your orders.",
        variant: "destructive",
      })
      router.push("/")
    }
  }, [user, loading, router, toast])

  useEffect(() => {
    const fetchUserOrders = async () => {
      if (!user) return

      try {
        setOrdersLoading(true)
        setError(null)
        const userOrders = await getUserOrders()
        setOrders(userOrders)
        console.log("Fetched user orders:", userOrders)
      } catch (error: any) {
        console.error("Failed to fetch user orders:", error)
        setError(error.message || "Failed to load orders")
        toast({
          title: "Error",
          description: "Failed to load your orders. Please check if the backend is running.",
          variant: "destructive",
        })
      } finally {
        setOrdersLoading(false)
      }
    }

    if (user) {
      fetchUserOrders()
    }
  }, [user, toast])

  const handleCancelOrder = async (orderId: string) => {
    setCancellingOrder(orderId)
    try {
      await cancelOrder(orderId)
      toast({
        title: "Order Cancelled",
        description: "Your order has been successfully cancelled.",
      })

      // Update the order in the local state
      setOrders((prevOrders) =>
        prevOrders.map((order) => (order._id === orderId ? { ...order, status: "cancelled" as const } : order)),
      )
    } catch (error: any) {
      toast({
        title: "Cancellation Failed",
        description: error.message || "Failed to cancel order. Please try again.",
        variant: "destructive",
      })
    } finally {
      setCancellingOrder(null)
    }
  }

  const handleDeleteOrder = async (orderId: string) => {
    setDeletingOrder(orderId)
    try {
      await deleteOrder(orderId)
      toast({
        title: "Order Deleted",
        description: "Your order has been permanently deleted.",
      })

      // Remove the order from the local state
      setOrders((prevOrders) => prevOrders.filter((order) => order._id !== orderId))
    } catch (error: any) {
      toast({
        title: "Deletion Failed",
        description: error.message || "Failed to delete order. Please try again.",
        variant: "destructive",
      })
    } finally {
      setDeletingOrder(null)
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending":
        return <Clock className="h-4 w-4" />
      case "processing":
        return <Package className="h-4 w-4" />
      case "shipped":
        return <Truck className="h-4 w-4" />
      case "delivered":
        return <CheckCircle className="h-4 w-4" />
      case "cancelled":
        return <XCircle className="h-4 w-4" />
      default:
        return <Clock className="h-4 w-4" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800 border-yellow-200"
      case "processing":
        return "bg-blue-100 text-blue-800 border-blue-200"
      case "shipped":
        return "bg-purple-100 text-purple-800 border-purple-200"
      case "delivered":
        return "bg-green-100 text-green-800 border-green-200"
      case "cancelled":
        return "bg-red-100 text-red-800 border-red-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  const canCancelOrder = (order: Order) => {
    return order.status === "pending" || order.status === "processing"
  }

  const canDeleteOrder = (order: Order) => {
    // Users can only delete cancelled orders
    return order.status === "cancelled"
  }

  const getProgressPercentage = (status: string) => {
    switch (status) {
      case "pending":
        return 25
      case "processing":
        return 50
      case "shipped":
        return 75
      case "delivered":
        return 100
      case "cancelled":
        return 0
      default:
        return 0
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const getImageUrl = (filename: string) => {
    if (!filename) return null
    return `http://localhost:5000/uploads/${filename}`
  }

  if (loading || !user) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p>Loading...</p>
        </div>
      </div>
    )
  }

  if (ordersLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">My Orders</h1>
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="bg-gray-300 h-32 rounded-lg"></div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">My Orders</h1>
        <Card className="text-center py-12">
          <CardContent>
            <XCircle className="h-16 w-16 text-red-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Error Loading Orders</h3>
            <p className="text-gray-600 mb-6">{error}</p>
            <Button onClick={() => window.location.reload()}>Try Again</Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">My Orders</h1>
        <p className="text-gray-600">Track and manage your orders</p>
      </div>

      {orders.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <Package className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No Orders Yet</h3>
            <p className="text-gray-600 mb-6">
              You haven't placed any orders yet. Start shopping to see your orders here!
            </p>
            <Button onClick={() => router.push("/products")}>Start Shopping</Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <Card key={order._id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg">Order #{order._id.substring(0, 8).toUpperCase()}</CardTitle>
                    <p className="text-sm text-gray-600 flex items-center mt-1">
                      <Calendar className="h-4 w-4 mr-1" />
                      Placed on {formatDate(order.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className={`${getStatusColor(order.status)} flex items-center gap-1 border`}>
                      {getStatusIcon(order.status)}
                      <span className="capitalize">{order.status}</span>
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {/* Progress Bar */}
                {order.status !== "cancelled" && (
                  <div className="mb-6">
                    <div className="flex justify-between text-sm text-gray-600 mb-2">
                      <span>Order Progress</span>
                      <span>{getProgressPercentage(order.status)}% Complete</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full transition-all duration-500 ${
                          order.status === "delivered" ? "bg-green-500" : "bg-blue-500"
                        }`}
                        style={{ width: `${getProgressPercentage(order.status)}%` }}
                      ></div>
                    </div>
                  </div>
                )}

                {/* Order Progress Tracker */}
                <div className="mb-6">
                  <OrderProgressTracker status={order.status} createdAt={order.createdAt} />
                </div>

                {/* Order Summary */}
                <div className="grid md:grid-cols-4 gap-4 mb-6">
                  <div className="flex items-center space-x-2">
                    <CreditCard className="h-4 w-4 text-gray-500" />
                    <span className="text-sm font-semibold">₹{order.totalAmount.toFixed(2)}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Package className="h-4 w-4 text-gray-500" />
                    <span className="text-sm">{order.items.reduce((sum, item) => sum + item.quantity, 0)} items</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <MapPin className="h-4 w-4 text-gray-500" />
                    <span className="text-sm">
                      {order.shippingAddress.city}, {order.shippingAddress.state}
                    </span>
                  </div>
                  {(order as any).discountAmount > 0 && (
                    <div className="flex items-center space-x-2 bg-green-50 p-2 rounded">
                      <span className="text-sm text-green-700">
                        Discount: ₹{(order as any).discountAmount.toFixed(2)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => router.push(`/orders/${order._id}`)}
                      className="flex items-center gap-1"
                    >
                      <Eye className="h-4 w-4" />
                      View Details
                    </Button>

                    {/* Cancel Order Button */}
                    {canCancelOrder(order) && (
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="destructive"
                            size="sm"
                            disabled={cancellingOrder === order._id}
                            className="flex items-center gap-1"
                          >
                            <AlertTriangle className="h-4 w-4" />
                            {cancellingOrder === order._id ? "Cancelling..." : "Cancel"}
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Cancel Order</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to cancel this order? This action cannot be undone. Order #
                              {order._id.substring(0, 8).toUpperCase()} for ₹{order.totalAmount.toFixed(2)} will be
                              cancelled.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Keep Order</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleCancelOrder(order._id)}
                              className="bg-red-600 hover:bg-red-700"
                            >
                              Cancel Order
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    )}

                    {/* Delete Order Button */}
                    {canDeleteOrder(order) && (
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="destructive"
                            size="sm"
                            disabled={deletingOrder === order._id}
                            className="flex items-center gap-1 bg-red-600 hover:bg-red-700"
                          >
                            <Trash2 className="h-4 w-4" />
                            {deletingOrder === order._id ? "Deleting..." : "Delete"}
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete Order</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to permanently delete this order? This action cannot be undone.
                              Order #{order._id.substring(0, 8).toUpperCase()} and all its data will be permanently
                              removed from your account.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Keep Order</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDeleteOrder(order._id)}
                              className="bg-red-600 hover:bg-red-700"
                            >
                              Delete Permanently
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    )}
                  </div>
                </div>

                {/* Order Items Preview */}
                <div className="border-t pt-4">
                  <h4 className="font-medium text-gray-900 mb-3">Items in this order:</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {order.items.slice(0, 3).map((item, index) => (
                      <div key={index} className="flex items-center space-x-3 p-2 bg-gray-50 rounded-lg">
                        <Image
                          src={item.image || "/placeholder.svg?height=40&width=40"}
                          alt={item.name}
                          width={40}
                          height={40}
                          className="rounded object-cover"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">{item.name}</p>
                          <p className="text-xs text-gray-500">
                            Qty: {item.quantity} {item.size && `• Size: ${item.size}`}
                          </p>
                          <p className="text-xs font-semibold text-green-600">₹{item.price.toFixed(2)}</p>

                          {/* Show custom images indicator */}
                          {(item.customFrontImage || item.customBackImage) && (
                            <div className="flex items-center gap-1 mt-1">
                              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                              <span className="text-xs text-blue-600">Custom Images</span>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                    {order.items.length > 3 && (
                      <div className="flex items-center justify-center p-2 bg-gray-100 rounded-lg text-sm text-gray-600">
                        +{order.items.length - 3} more items
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
