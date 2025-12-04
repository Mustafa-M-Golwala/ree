const express = require("express")
const Product = require("../models/Product")
const { adminAuth } = require("../middleware/auth")

const router = express.Router()

// Get all products
router.get("/", async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 })
    res.json(products)
  } catch (error) {
    console.error("Get products error:", error)
    res.status(500).json({ message: "Server error" })
  }
})

// Get single product
router.get("/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
    if (!product) {
      return res.status(404).json({ message: "Product not found" })
    }
    res.json(product)
  } catch (error) {
    console.error("Get product error:", error)
    res.status(500).json({ message: "Server error" })
  }
})

// Create product (admin only)
router.post("/", adminAuth, async (req, res) => {
  try {
    const { name, description, price, category, image, images, sizes, printable } = req.body

    const imagesArray = Array.isArray(images)
      ? images.filter(Boolean)
      : typeof images === "string" && images
        ? [images]
        : []

    console.log("Creating product with data:", {
      name,
      description,
      price,
      category,
      image,
      images: imagesArray,
      sizes,
      printable,
    })

    const product = new Product({
      name,
      description,
      price,
      category,
      image,
      images: imagesArray,
      sizes,
      printable: Boolean(printable),
    })

    const savedProduct = await product.save()
    console.log("Product saved:", savedProduct)
    res.status(201).json(savedProduct)
  } catch (error) {
    console.error("Create product error:", error)
    res.status(500).json({ message: "Server error" })
  }
})

// Update product (admin only)
router.put("/:id", adminAuth, async (req, res) => {
  try {
    const { name, description, price, category, image, images, sizes, printable } = req.body

    const imagesArray = Array.isArray(images)
      ? images.filter(Boolean)
      : typeof images === "string" && images
        ? [images]
        : []

    console.log("Updating product with data:", {
      name,
      description,
      price,
      category,
      image,
      images: imagesArray,
      sizes,
      printable,
    })

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      {
        name,
        description,
        price,
        category,
        image,
        images: imagesArray,
        sizes,
        printable: Boolean(printable),
      },
      { new: true },
    )

    if (!product) {
      return res.status(404).json({ message: "Product not found" })
    }

    console.log("Product updated:", product)
    res.json(product)
  } catch (error) {
    console.error("Update product error:", error)
    res.status(500).json({ message: "Server error" })
  }
})

// Delete product (admin only)
router.delete("/:id", adminAuth, async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id)

    if (!product) {
      return res.status(404).json({ message: "Product not found" })
    }

    res.json({ message: "Product deleted successfully" })
  } catch (error) {
    console.error("Delete product error:", error)
    res.status(500).json({ message: "Server error" })
  }
})

module.exports = router
