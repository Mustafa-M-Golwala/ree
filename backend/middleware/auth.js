const jwt = require("jsonwebtoken")
const User = require("../models/User")

const SECRET = process.env.JWT_SECRET || "your-secret-key"

function getToken(req) {
  const header = req.header("Authorization")
  if (!header) {
    console.log("[v0] No Authorization header found")
    return null
  }
  const token = header.startsWith("Bearer ") ? header.slice(7) : header
  console.log("[v0] Token extracted from header")
  return token
}

const auth = async (req, res, next) => {
  try {
    const token = getToken(req)
    if (!token) {
      console.log("[v0] Auth failed: No token provided")
      return res.status(401).json({ message: "No token, authorization denied" })
    }

    let decoded
    try {
      decoded = jwt.verify(token, SECRET)
      console.log("[v0] Token verified successfully, userId:", decoded.userId)
    } catch (e) {
      console.log("[v0] Token verification failed:", e.message)
      if (e.name === "TokenExpiredError") return res.status(401).json({ message: "Token has expired" })
      return res.status(401).json({ message: "Token is not valid" })
    }

    const user = await User.findById(decoded.userId).select("_id email role")
    if (!user) {
      console.log("[v0] User not found for userId:", decoded.userId)
      return res.status(401).json({ message: "User not found" })
    }

    req.user = { userId: user._id.toString(), role: user.role || "user", email: user.email }
    console.log("[v0] Auth successful for user:", req.user.userId)
    next()
  } catch (error) {
    console.error("[v0] Auth middleware error:", error)
    res.status(500).json({ message: "Authentication failed" })
  }
}

const adminAuth = async (req, res, next) => {
  auth(req, res, () => {
    if (req.user?.role !== "admin") {
      console.log("[v0] Admin auth failed: User role is", req.user?.role)
      return res.status(403).json({ message: "Access denied. Admin only." })
    }
    console.log("[v0] Admin auth successful")
    next()
  })
}

module.exports = { auth, adminAuth }
