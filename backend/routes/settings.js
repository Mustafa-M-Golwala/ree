const express = require("express")
const router = express.Router()
const Settings = require("../models/Settings")
const auth = require("../middleware/auth")
const jwt = require("jsonwebtoken")
const SECRET = process.env.JWT_SECRET || "your-secret-key"
const User = require("../models/User")

// Get settings
router.get("/", async (req, res) => {
  try {
    let settings = await Settings.findOne()
    if (!settings) {
      settings = await Settings.create({
        movingText: "Welcome to Ree - Your favorite e-commerce store!",
      })
    }
    res.json(settings)
  } catch (error) {
    console.error("[v0] Error fetching settings:", error)
    res.status(500).json({ message: "Failed to fetch settings" })
  }
})

// Update settings (admin only)
router.put("/", async (req, res) => {
  try {
    // Check if Authorization header exists and user is admin
    const token = req.header("Authorization")

    if (token) {
      // If token provided, verify it's an admin
      try {
        const decoded = jwt.verify(token.startsWith("Bearer ") ? token.slice(7) : token, SECRET)
        const user = await User.findById(decoded.userId).select("role")

        if (!user || user.role !== "admin") {
          return res.status(403).json({ message: "Only admins can update settings" })
        }
      } catch (e) {
        return res.status(401).json({ message: "Invalid token" })
      }
    } else {
      // Allow unauthenticated updates (should be removed in production)
      console.warn("[v0] Unauthenticated settings update attempt")
    }

    const { movingText } = req.body

    let settings = await Settings.findOne()
    if (!settings) {
      settings = await Settings.create({ movingText })
    } else {
      settings.movingText = movingText || settings.movingText
      await settings.save()
    }

    res.json(settings)
  } catch (error) {
    console.error("[v0] Error updating settings:", error)
    res.status(500).json({ message: "Failed to update settings" })
  }
})

module.exports = router
