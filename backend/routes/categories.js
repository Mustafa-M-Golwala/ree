const express = require("express")
const Category = require("../models/Category")
const { adminAuth } = require("../middleware/auth")

const router = express.Router()

// Get all categories
router.get("/", async (req, res) => {
  try {
    const categories = await Category.find().sort({ name: 1 })
    res.json(categories)
  } catch (error) {
    console.error("Get categories error:", error)
    res.status(500).json({ message: "Server error" })
  }
})

// Create category (admin only)
router.post("/", adminAuth, async (req, res) => {
  try {
    const { name, description, image } = req.body // Ensure 'image' is destructured from the request body

    // Check if category already exists
    const existingCategory = await Category.findOne({ name })
    if (existingCategory) {
      return res.status(400).json({ message: "Category already exists" })
    }

    const category = new Category({ name, description, image }) // Pass 'image' to the Category constructor
    await category.save()

    res.status(201).json(category)
  } catch (error) {
    console.error("Create category error:", error)
    res.status(500).json({ message: "Server error" })
  }
})

// Update category (admin only)
router.put("/:id", adminAuth, async (req, res) => {
  try {
    const { name, description, image } = req.body // Ensure 'image' is destructured from the request body

    const category = await Category.findByIdAndUpdate(
      req.params.id,
      { name, description, image }, // Pass 'image' to the update operation
      { new: true, runValidators: true }, // `new: true` returns the updated document, `runValidators: true` runs schema validators
    )

    if (!category) {
      return res.status(404).json({ message: "Category not found" })
    }

    res.json(category)
  } catch (error) {
    console.error("Update category error:", error)
    res.status(500).json({ message: "Server error" })
  }
})

// Delete category (admin only)
router.delete("/:id", adminAuth, async (req, res) => {
  try {
    const category = await Category.findByIdAndDelete(req.params.id)

    if (!category) {
      return res.status(404).json({ message: "Category not found" })
    }

    res.json({ message: "Category deleted successfully" })
  } catch (error) {
    console.error("Delete category error:", error)
    res.status(500).json({ message: "Server error" })
  }
})

module.exports = router
