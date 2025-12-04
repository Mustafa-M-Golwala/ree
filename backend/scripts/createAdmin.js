const mongoose = require("mongoose")
const bcrypt = require("bcryptjs")
require("dotenv").config()

// Import User model
const User = require("../models/User")

const createAdminUser = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI)
    console.log("Connected to MongoDB")

    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: "admin@store.com" })
    if (existingAdmin) {
      console.log("Admin user already exists!")
      console.log("Email: admin@store.com")
      console.log("Password: admin123")
      process.exit(0)
    }

    // Create admin user
    const adminUser = new User({
      name: "Store Admin",
      email: "admin@store.com",
      password: "admin123", // This will be hashed by the pre-save middleware
      role: "admin",
    })

    await adminUser.save()

    console.log("✅ Admin user created successfully!")
    console.log("📧 Email: admin@store.com")
    console.log("🔑 Password: admin123")
    console.log("👑 Role: admin")

    process.exit(0)
  } catch (error) {
    console.error("❌ Error creating admin user:", error)
    process.exit(1)
  }
}

createAdminUser()
