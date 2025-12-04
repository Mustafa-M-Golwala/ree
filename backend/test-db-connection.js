const mongoose = require("mongoose")
require("dotenv").config()

async function testConnection() {
  try {
    console.log("🔍 Testing MongoDB Connection...")
    console.log("MONGODB_URI exists:", !!process.env.MONGODB_URI)

    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI not found in environment variables")
    }

    console.log("🔄 Connecting to MongoDB...")
    const conn = await mongoose.connect(process.env.MONGODB_URI)

    console.log("✅ Connection successful!")
    console.log("📍 Host:", conn.connection.host)
    console.log("🗄️  Database:", conn.connection.name)
    console.log("🔗 Connection State:", conn.connection.readyState)

    // Test a simple operation
    const collections = await mongoose.connection.db.listCollections().toArray()
    console.log(
      "📋 Collections:",
      collections.map((c) => c.name),
    )

    await mongoose.connection.close()
    console.log("🔴 Connection closed.")
    process.exit(0)
  } catch (error) {
    console.error("❌ Connection failed:", error.message)
    console.error("Full error:", error)
    process.exit(1)
  }
}

testConnection()
