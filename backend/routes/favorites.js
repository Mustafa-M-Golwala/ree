const express = require("express")
const Favorite = require("../models/Favorite")
const Product = require("../models/Product")
const { auth } = require("../middleware/auth")

const router = express.Router()

// GET /api/favorites - list current user's favorite products
router.get("/", auth, async (req, res) => {
  try {
    console.log("[v0] GET FAVORITES - User ID:", req.user.userId)

    const favorites = await Favorite.find({ user: req.user.userId }).populate("product").sort({ createdAt: -1 })

    // Map to products, filter out any removed products
    const products = favorites.filter((f) => f.product).map((f) => f.product)

    console.log(`[v0] Found ${products.length} favorites`)
    res.json(products)
  } catch (error) {
    console.error("[v0] Get favorites error:", error)
    res.status(500).json({ message: "Server error" })
  }
})

// POST /api/favorites/:productId - add product to favorites
router.post("/:productId", auth, async (req, res) => {
  try {
    console.log("[v0] ADD TO FAVORITES - Product ID:", req.params.productId, "User ID:", req.user.userId)

    const { productId } = req.params
    const userId = req.user.userId

    const product = await Product.findById(productId)
    if (!product) return res.status(404).json({ message: "Product not found" })

    const exists = await Favorite.findOne({ user: userId, product: productId })
    if (exists) return res.status(400).json({ message: "Product already in favorites" })

    await Favorite.create({ user: userId, product: productId })
    console.log("[v0] Added to favorites")
    res.status(201).json(product)
  } catch (error) {
    console.error("[v0] Add to favorites error:", error)
    if (error.code === 11000) return res.status(400).json({ message: "Product already in favorites" })
    res.status(500).json({ message: "Server error" })
  }
})

// DELETE /api/favorites/:productId - remove from favorites
router.delete("/:productId", auth, async (req, res) => {
  try {
    console.log("[v0] REMOVE FROM FAVORITES - Product ID:", req.params.productId, "User ID:", req.user.userId)

    const { productId } = req.params
    const userId = req.user.userId

    const favorite = await Favorite.findOneAndDelete({ user: userId, product: productId })
    if (!favorite) return res.status(404).json({ message: "Favorite not found" })

    console.log("[v0] Removed from favorites")
    res.json({ message: "Removed from favorites" })
  } catch (error) {
    console.error("[v0] Remove from favorites error:", error)
    res.status(500).json({ message: "Server error" })
  }
})

module.exports = router
