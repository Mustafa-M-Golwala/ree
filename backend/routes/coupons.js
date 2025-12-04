const express = require("express")
const Coupon = require("../models/Coupon")
const { auth, adminAuth } = require("../middleware/auth")

const router = express.Router()

// GET ALL COUPONS (ADMIN ONLY)
router.get("/admin/all", adminAuth, async (req, res) => {
  try {
    console.log("[v0] GET ALL COUPONS (ADMIN)")

    const coupons = await Coupon.find().sort({ createdAt: -1 })

    console.log(`[v0] Found ${coupons.length} coupons`)
    res.json(coupons)
  } catch (error) {
    console.error("[v0] ERROR fetching coupons:", error)
    res.status(500).json({
      message: "Error fetching coupons",
      error: error.message,
    })
  }
})

// VALIDATE COUPON (USER)
router.post("/validate", auth, async (req, res) => {
  try {
    const { code, orderAmount } = req.body

    console.log("[v0] VALIDATE COUPON - Code:", code, "Amount:", orderAmount)

    if (!code) {
      return res.status(400).json({ message: "Coupon code is required" })
    }

    const coupon = await Coupon.findOne({ code: code.toUpperCase() })

    if (!coupon) {
      return res.status(404).json({ message: "Coupon not found" })
    }

    // Check if active
    if (!coupon.active) {
      return res.status(400).json({ message: "This coupon is no longer active" })
    }

    // Check expiry
    if (coupon.expiryDate && new Date() > coupon.expiryDate) {
      return res.status(400).json({ message: "This coupon has expired" })
    }

    // Check max uses
    if (coupon.maxUses && coupon.currentUses >= coupon.maxUses) {
      return res.status(400).json({ message: "This coupon has reached its usage limit" })
    }

    // Check minimum order amount
    if (orderAmount < coupon.minOrderAmount) {
      return res.status(400).json({
        message: `Minimum order amount of ₹${coupon.minOrderAmount} required for this coupon`,
      })
    }

    // Calculate discount
    let discount = 0
    if (coupon.discountType === "percentage") {
      discount = (orderAmount * coupon.discountValue) / 100
      if (coupon.maxDiscount) {
        discount = Math.min(discount, coupon.maxDiscount)
      }
    } else {
      discount = coupon.discountValue
    }

    const finalAmount = Math.max(0, orderAmount - discount)

    console.log("[v0] Coupon valid - Discount:", discount, "Final amount:", finalAmount)

    res.json({
      valid: true,
      coupon: {
        code: coupon.code,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
      },
      discount,
      finalAmount,
    })
  } catch (error) {
    console.error("[v0] ERROR validating coupon:", error)
    res.status(500).json({
      message: "Error validating coupon",
      error: error.message,
    })
  }
})

// CREATE COUPON (ADMIN ONLY)
router.post("/", adminAuth, async (req, res) => {
  try {
    console.log("[v0] CREATE COUPON")

    const { code, discountType, discountValue, maxUses, minOrderAmount, maxDiscount, expiryDate, description } =
      req.body

    if (!code || !discountType || discountValue === undefined) {
      return res.status(400).json({ message: "Code, discount type, and discount value are required" })
    }

    const coupon = new Coupon({
      code: code.toUpperCase(),
      discountType,
      discountValue,
      maxUses: maxUses || null,
      minOrderAmount: minOrderAmount || 0,
      maxDiscount: maxDiscount || null,
      expiryDate: expiryDate ? new Date(expiryDate) : null,
      description: description || "",
      active: true,
    })

    await coupon.save()

    console.log("[v0] Coupon created:", coupon._id)

    res.status(201).json({
      message: "Coupon created successfully",
      coupon,
    })
  } catch (error) {
    console.error("[v0] ERROR creating coupon:", error)
    res.status(500).json({
      message: "Error creating coupon",
      error: error.message,
    })
  }
})

// UPDATE COUPON (ADMIN ONLY)
router.put("/:id", adminAuth, async (req, res) => {
  try {
    console.log("[v0] UPDATE COUPON - ID:", req.params.id)

    const { code, discountType, discountValue, maxUses, minOrderAmount, maxDiscount, expiryDate, active, description } =
      req.body

    const coupon = await Coupon.findByIdAndUpdate(
      req.params.id,
      {
        code: code ? code.toUpperCase() : undefined,
        discountType,
        discountValue,
        maxUses,
        minOrderAmount,
        maxDiscount,
        expiryDate: expiryDate ? new Date(expiryDate) : undefined,
        active,
        description,
      },
      { new: true },
    )

    if (!coupon) {
      return res.status(404).json({ message: "Coupon not found" })
    }

    console.log("[v0] Coupon updated")

    res.json({
      message: "Coupon updated successfully",
      coupon,
    })
  } catch (error) {
    console.error("[v0] ERROR updating coupon:", error)
    res.status(500).json({
      message: "Error updating coupon",
      error: error.message,
    })
  }
})

// DELETE COUPON (ADMIN ONLY)
router.delete("/:id", adminAuth, async (req, res) => {
  try {
    console.log("[v0] DELETE COUPON - ID:", req.params.id)

    const coupon = await Coupon.findByIdAndDelete(req.params.id)

    if (!coupon) {
      return res.status(404).json({ message: "Coupon not found" })
    }

    console.log("[v0] Coupon deleted")

    res.json({ message: "Coupon deleted successfully" })
  } catch (error) {
    console.error("[v0] ERROR deleting coupon:", error)
    res.status(500).json({
      message: "Error deleting coupon",
      error: error.message,
    })
  }
})

module.exports = router
