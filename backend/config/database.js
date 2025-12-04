const mongoose = require("mongoose")
const path = require("path")

// Load environment variables from .env file
require("dotenv").config({ path: path.join(__dirname, "../.env") })

const connectDB = async () => {
  try {
    console.log("🔍 Environment Variables Check:")
    console.log("NODE_ENV:", process.env.NODE_ENV)
    console.log("PORT:", process.env.PORT)
    console.log("MONGODB_URI exists:", !!process.env.MONGODB_URI)
    console.log("JWT_SECRET exists:", !!process.env.JWT_SECRET)

    const mongoURI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/ecommerce"

    if (!mongoURI) {
      throw new Error("MONGODB_URI environment variable is not defined")
    }

    console.log("🔄 Attempting to connect to MongoDB Atlas...")
    console.log("Connection string:", mongoURI.replace(/:[^:@]*@/, ":****@"))

    // Minimal connection options - no deprecated options
    mongoose.set("strictQuery", true)
    const conn = await mongoose.connect(mongoURI, {
      dbName: process.env.MONGO_DB || undefined,
    })

    console.log(`✅ MongoDB Connected Successfully!`)
    console.log(`📍 Host: ${conn.connection.host}`)
    console.log(`🗄️  Database: ${conn.connection.name}`)
    console.log(`🔗 Connection State: ${conn.connection.readyState}`)

    return conn
  } catch (error) {
    console.error("❌ Database connection failed:")
    console.error("Error message:", error.message)
    console.error("Full error:", error)

    if (error.message.includes("authentication failed")) {
      console.log("\n🔧 AUTHENTICATION ISSUE:")
      console.log("1. Check your MongoDB Atlas username and password")
      console.log("2. Make sure the user has proper database permissions")
    }

    if (error.message.includes("IP") || error.message.includes("not allowed")) {
      console.log("\n🔧 IP WHITELIST ISSUE:")
      console.log("1. Go to MongoDB Atlas → Network Access")
      console.log("2. Add your current IP address or use 0.0.0.0/0 for development")
      console.log("3. Wait 1-2 minutes for changes to take effect")
    }

    console.log("\n⚠️  Server will exit now. Fix the connection and restart.")
    process.exit(1)
  }
}

// Handle connection events
mongoose.connection.on("connected", () => {
  console.log("🟢 Mongoose connected to MongoDB Atlas")
})

mongoose.connection.on("error", (err) => {
  console.log("🔴 Mongoose connection error:", err.message)
})

mongoose.connection.on("disconnected", () => {
  console.log("🟡 Mongoose disconnected from MongoDB Atlas")
})

// Graceful shutdown
process.on("SIGINT", async () => {
  try {
    await mongoose.connection.close()
    console.log("🔴 MongoDB connection closed due to app termination")
    process.exit(0)
  } catch (error) {
    console.error("Error during graceful shutdown:", error)
    process.exit(1)
  }
})

module.exports = connectDB
