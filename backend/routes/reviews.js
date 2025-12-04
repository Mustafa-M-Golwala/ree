const express = require("express")
const Review = require("../models/Review")
const { auth } = require("../middleware/auth")

const router = express.Router()

// Get average rating and reviews for a product
router.get("/product/:productId", async (req, res) => {
  try {
    const { productId } = req.params
    const reviews = await Review.find({ productId })

    if (reviews.length === 0) {
      return res.json({ averageRating: 0, reviewCount: 0, reviews: [] })
    }

    const averageRating =
      Math.round((reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length) * 10) / 10
    res.json({
      averageRating,
      reviewCount: reviews.length,
      reviews,
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

router.post("/", auth, async (req, res) => {
  try {
    const { productId, rating, comment } = req.body
    const userId = req.user.userId

    const review = new Review({
      productId,
      userId,
      rating,
      comment,
    })

    await review.save()
    res.status(201).json(review)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

module.exports = router
