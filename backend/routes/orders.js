const express = require("express")
const Order = require("../models/Order")
const Product = require("../models/Product")
const { auth, adminAuth } = require("../middleware/auth")
const upload = require("../middleware/upload")
const path = require("path")
const fs = require("fs")

const router = express.Router()

// GET MY ORDERS - MUST BE BEFORE /:id route
router.get("/my-orders", auth, async (req, res) => {
  try {
    console.log("[v0] GET MY ORDERS - User ID:", req.user.userId)

    const orders = await Order.find({ userId: req.user.userId })
      .sort({ createdAt: -1 })
      .populate("userId", "name email")

    console.log(`[v0] Found ${orders.length} orders`)
    res.json(orders)
  } catch (error) {
    console.error("[v0] ERROR fetching my orders:", error)
    res.status(500).json({
      message: "Error fetching orders",
      error: error.message,
    })
  }
})

// GET ALL ORDERS (ADMIN) - MUST BE BEFORE /:id route
router.get("/admin/all", adminAuth, async (req, res) => {
  try {
    console.log("[v0] GET ALL ORDERS (ADMIN)")

    const orders = await Order.find().sort({ createdAt: -1 }).populate("userId", "name email")

    console.log(`[v0] Found ${orders.length} orders`)
    res.json(orders)
  } catch (error) {
    console.error("[v0] ERROR fetching all orders:", error)
    res.status(500).json({
      message: "Error fetching orders",
      error: error.message,
    })
  }
})

// CREATE ORDER
router.post(
  "/",
  auth,
  upload.fields([
    { name: "customFrontImage", maxCount: 10 },
    { name: "customBackImage", maxCount: 10 },
  ]),
  async (req, res) => {
    try {
      console.log("[v0] CREATE ORDER - User ID:", req.user.userId)

      let orderData = {}

      // Parse form data with files
      if (req.files && Object.keys(req.files).length > 0) {
        console.log("[v0] Processing multipart form data with files")
        orderData = {
          items: JSON.parse(req.body.items || "[]"),
          shippingAddress: JSON.parse(req.body.shippingAddress || "{}"),
          paymentMethod: req.body.paymentMethod || "card",
          orderNotes: req.body.orderNotes || "",
          couponCode: req.body.couponCode || null,
          discountAmount: Number.parseFloat(req.body.discountAmount) || 0,
          originalAmount: Number.parseFloat(req.body.originalAmount) || null,
        }

        const frontImages = req.files.customFrontImage || []
        const backImages = req.files.customBackImage || []

        orderData.items.forEach((item, i) => {
          if (frontImages[i] && frontImages[i].size > 0) {
            item.customFrontImage = frontImages[i].filename
          }
          if (backImages[i] && backImages[i].size > 0) {
            item.customBackImage = backImages[i].filename
          }
        })
      } else {
        // Parse pure JSON
        orderData = req.body
      }

      console.log("[v0] Order data:", JSON.stringify(orderData, null, 2))

      // Validate items
      if (!Array.isArray(orderData.items) || orderData.items.length === 0) {
        return res.status(400).json({ message: "Order must contain at least one item" })
      }

      // Validate shipping address
      if (!orderData.shippingAddress) {
        return res.status(400).json({ message: "Shipping address is required" })
      }

      // Process items
      let totalAmount = 0
      const processedItems = []

      for (const item of orderData.items) {
        if (!item.productId || !item.quantity) {
          return res.status(400).json({ message: "Each item must have productId and quantity" })
        }

        // Get product
        const product = await Product.findById(item.productId)
        if (!product) {
          return res.status(400).json({ message: `Product ${item.productId} not found` })
        }

        // Check stock
        if (product.quantity < item.quantity) {
          return res.status(400).json({
            message: `Not enough stock for ${product.name}. Available: ${product.quantity}`,
          })
        }

        // Reduce stock
        product.quantity -= item.quantity
        await product.save()

        const processedItem = {
          productId: item.productId,
          name: item.name || product.name,
          price: item.price || product.price,
          quantity: item.quantity,
          size: item.size || null,
          image: item.image || product.image || null,
          customFrontImage: item.customFrontImage || null,
          customBackImage: item.customBackImage || null,
        }

        processedItems.push(processedItem)
        totalAmount += processedItem.price * processedItem.quantity
      }

      const finalAmount = orderData.couponCode ? orderData.totalAmount : totalAmount
      const discountAmount = orderData.discountAmount || 0
      const originalAmount = orderData.originalAmount || totalAmount

      // Create order
      const order = new Order({
        userId: req.user.userId,
        items: processedItems,
        totalAmount: finalAmount,
        couponCode: orderData.couponCode || null,
        discountAmount: discountAmount,
        originalAmount: originalAmount,
        shippingAddress: {
          fullName: orderData.shippingAddress.fullName || "",
          address: orderData.shippingAddress.address || "",
          city: orderData.shippingAddress.city || "",
          state: orderData.shippingAddress.state || "",
          zipCode: orderData.shippingAddress.zipCode || "",
          phone: orderData.shippingAddress.phone || null,
          country: orderData.shippingAddress.country || "IN",
        },
        paymentMethod: orderData.paymentMethod || "card",
        orderNotes: orderData.orderNotes || "",
        status: "pending",
      })

      await order.save()

      console.log("[v0] Order created:", order._id)

      res.status(201).json({
        message: "Order created successfully",
        order,
      })
    } catch (error) {
      console.error("[v0] ERROR creating order:", error)

      // Clean up files
      if (req.files) {
        Object.values(req.files)
          .flat()
          .forEach((file) => {
            try {
              fs.unlinkSync(file.path)
            } catch (e) {
              console.error("[v0] Error deleting file:", e)
            }
          })
      }

      res.status(500).json({
        message: "Error creating order",
        error: error.message,
      })
    }
  },
)

// GET SINGLE ORDER - AFTER specific routes
router.get("/:id", auth, async (req, res) => {
  try {
    console.log("[v0] GET ORDER - Order ID:", req.params.id)

    const order = await Order.findById(req.params.id).populate("userId", "name email")

    if (!order) {
      return res.status(404).json({ message: "Order not found" })
    }

    // Check access
    if (order.userId._id.toString() !== req.user.userId && req.user.role !== "admin") {
      return res.status(403).json({ message: "Access denied" })
    }

    res.json(order)
  } catch (error) {
    console.error("[v0] ERROR fetching order:", error)
    res.status(500).json({
      message: "Error fetching order",
      error: error.message,
    })
  }
})

// UPDATE ORDER STATUS (ADMIN ONLY)
router.put("/:id/status", adminAuth, async (req, res) => {
  try {
    console.log("[v0] UPDATE ORDER STATUS - Order ID:", req.params.id)
    console.log("[v0] New status:", req.body.status)

    const { status } = req.body

    const validStatuses = ["pending", "processing", "shipped", "delivered", "cancelled"]
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid status" })
    }

    const order = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true }).populate(
      "userId",
      "name email",
    )

    if (!order) {
      return res.status(404).json({ message: "Order not found" })
    }

    console.log("[v0] Order status updated")

    res.json({
      message: "Order status updated",
      order,
    })
  } catch (error) {
    console.error("[v0] ERROR updating order status:", error)
    res.status(500).json({
      message: "Error updating order status",
      error: error.message,
    })
  }
})

// CANCEL ORDER (USER)
router.put("/:id/cancel", auth, async (req, res) => {
  try {
    console.log("[v0] CANCEL ORDER - Order ID:", req.params.id)
    console.log("[v0] User ID:", req.user.userId)

    const order = await Order.findById(req.params.id)

    if (!order) {
      return res.status(404).json({ message: "Order not found" })
    }

    // Check ownership
    if (order.userId.toString() !== req.user.userId) {
      return res.status(403).json({ message: "Access denied" })
    }

    // Check if cancellable
    if (["shipped", "delivered"].includes(order.status)) {
      return res.status(400).json({ message: "Cannot cancel shipped or delivered orders" })
    }

    if (order.status === "cancelled") {
      return res.status(400).json({ message: "Order already cancelled" })
    }

    // Restore stock
    for (const item of order.items) {
      const product = await Product.findById(item.productId)
      if (product) {
        product.quantity += item.quantity
        await product.save()
      }
    }

    order.status = "cancelled"
    await order.save()

    console.log("[v0] Order cancelled")

    res.json({
      message: "Order cancelled successfully",
      order,
    })
  } catch (error) {
    console.error("[v0] ERROR cancelling order:", error)
    res.status(500).json({
      message: "Error cancelling order",
      error: error.message,
    })
  }
})

// DELETE ORDER (ADMIN OR USER IF CANCELLED)
router.delete("/:id", auth, async (req, res) => {
  try {
    console.log("[v0] DELETE ORDER - Order ID:", req.params.id)
    console.log("[v0] User role:", req.user.role)

    const order = await Order.findById(req.params.id)

    if (!order) {
      return res.status(404).json({ message: "Order not found" })
    }

    // Check permissions
    const isOwner = order.userId.toString() === req.user.userId
    const isAdmin = req.user.role === "admin"

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: "Access denied" })
    }

    // Users can only delete cancelled orders
    if (!isAdmin && order.status !== "cancelled") {
      return res.status(400).json({ message: "Can only delete cancelled orders" })
    }

    // Delete custom images
    for (const item of order.items) {
      if (item.customFrontImage) {
        try {
          fs.unlinkSync(path.join(__dirname, "../uploads", item.customFrontImage))
        } catch (e) {
          console.error("[v0] Error deleting front image:", e)
        }
      }
      if (item.customBackImage) {
        try {
          fs.unlinkSync(path.join(__dirname, "../uploads", item.customBackImage))
        } catch (e) {
          console.error("[v0] Error deleting back image:", e)
        }
      }
    }

    await Order.findByIdAndDelete(req.params.id)

    console.log("[v0] Order deleted")

    res.json({ message: "Order deleted successfully" })
  } catch (error) {
    console.error("[v0] ERROR deleting order:", error)
    res.status(500).json({
      message: "Error deleting order",
      error: error.message,
    })
  }
})

module.exports = router
