// backend/routes/auth.js
const express = require("express")
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")
const User = require("../models/User")

const router = express.Router()
const SECRET = process.env.JWT_SECRET || "your-secret-key"

function signToken(userId, role) {
  return jwt.sign({ userId, role }, SECRET, { expiresIn: "7d" })
}

// Register
router.post("/register", async (req, res) => {
  try {
    const { name, email, password, role = "user" } = req.body
    if (!name || !email || !password) return res.status(400).json({ message: "Missing required fields" })

    const existing = await User.findOne({ email })
    if (existing) return res.status(400).json({ message: "User already exists" })

    // If your User model hashes via pre-save, do NOT hash here.
    // To be safe with either setup:
    let user
    if (typeof (User.schema.path("password").options || {}).select !== "boolean") {
      // assume pre-save hook present
      user = new User({ name, email, password, role })
    } else {
      // no pre-save; hash here
      const hash = await bcrypt.hash(password, 10)
      user = new User({ name, email, password: hash, role })
    }

    await user.save()
    const token = signToken(user._id.toString(), user.role)
    res.status(201).json({ token, user: { _id: user._id, name: user.name, email: user.email, role: user.role } })
  } catch (error) {
    console.error("Registration error:", error)
    res.status(500).json({ message: "Server error" })
  }
})

// Login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body
    const user = await User.findOne({ email })
    if (!user) return res.status(400).json({ message: "Invalid credentials" })

    let valid = false
    if (typeof user.comparePassword === "function") {
      valid = await user.comparePassword(password)
    } else {
      valid = await bcrypt.compare(password, user.password)
    }
    if (!valid) return res.status(400).json({ message: "Invalid credentials" })

    const token = signToken(user._id.toString(), user.role)
    res.json({ token, user: { _id: user._id, name: user.name, email: user.email, role: user.role } })
  } catch (error) {
    console.error("Login error:", error)
    res.status(500).json({ message: "Server error" })
  }
})

// Verify current token
router.get("/verify", async (req, res) => {
  try {
    const auth = req.header("Authorization")
    if (!auth) return res.status(401).json({ valid: false, message: "No token" })
    const token = auth.replace("Bearer ", "")
    const decoded = jwt.verify(token, SECRET)
    const user = await User.findById(decoded.userId).select("_id name email role")
    if (!user) return res.status(401).json({ valid: false, message: "User not found" })
    res.json({ valid: true, user })
  } catch (e) {
    const msg = e.name === "TokenExpiredError" ? "Token has expired" : "Token is not valid"
    res.status(401).json({ valid: false, message: msg })
  }
})

module.exports = router
