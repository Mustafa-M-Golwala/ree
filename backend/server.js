const express = require("express")
const mongoose = require("mongoose")
const cors = require("cors")
const path = require("path")
require("dotenv").config()

const connectDB = require("./config/database")

// Import routes
const authRoutes = require("./routes/auth")
const productRoutes = require("./routes/products")
const categoryRoutes = require("./routes/categories")
const orderRoutes = require("./routes/orders")
const favoriteRoutes = require("./routes/favorites")
const carouselRoutes = require("./routes/carousel")
const couponRoutes = require("./routes/coupons")
const settingsRoutes = require("./routes/settings")
const reviewRoutes = require("./routes/reviews")

const app = express()

app.use(
  cors({
    origin: ["http://localhost:3000", "http://127.0.0.1:3000", "http://localhost:3001"],
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization"],
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  }),
)

// Middleware
app.use(express.json({ limit: "10mb" }))
app.use(express.urlencoded({ extended: true, limit: "10mb" }))

// Static files
app.use("/uploads", express.static(path.join(__dirname, "uploads")))

// Health checks
app.get("/api/health", (req, res) => {
  const state = mongoose.connection.readyState
  const stateMap = { 0: "Disconnected", 1: "Connected", 2: "Connecting", 3: "Disconnecting" }
  res.json({
    ok: true,
    mongo: stateMap[state],
    timestamp: new Date().toISOString(),
  })
})

app.get("/api/test-db", (req, res) => {
  const state = mongoose.connection.readyState
  const stateMap = { 0: "Disconnected", 1: "Connected", 2: "Connecting", 3: "Disconnecting" }
  res.json({
    status: stateMap[state],
    name: mongoose.connection.name || "N/A",
  })
})

console.log("[v0] Registering routes...")
app.use("/api/auth", authRoutes)
app.use("/api/products", productRoutes)
app.use("/api/categories", categoryRoutes)
app.use("/api/orders", orderRoutes)
app.use("/api/favorites", favoriteRoutes)
app.use("/api/carousel", carouselRoutes)
app.use("/api/coupons", couponRoutes)
app.use("/api/settings", settingsRoutes)
app.use("/api/reviews", reviewRoutes)
console.log("[v0] All routes registered")

// 404
app.use("*", (req, res) => {
  console.log("[v0] 404 - Route not found:", req.originalUrl)
  res.status(404).json({ message: `Route ${req.originalUrl} not found` })
})

// Error handler
app.use((err, req, res, next) => {
  console.error("[v0] Server error:", err)
  if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({ message: "File too large" })
  }
  res.status(500).json({ message: "Internal server error" })
})

// Start server
const start = async () => {
  try {
    await connectDB()
    const PORT = process.env.PORT || 5000
    app.listen(PORT, () => {
      console.log(`✅ Server running on http://localhost:${PORT}`)
      console.log(`🧪 Health: http://localhost:${PORT}/api/health`)
      console.log(`📊 Test DB: http://localhost:${PORT}/api/test-db`)
    })
  } catch (e) {
    console.error("Failed to start server:", e)
    process.exit(1)
  }
}

start()
