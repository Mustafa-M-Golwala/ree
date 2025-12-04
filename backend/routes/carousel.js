const express = require("express")
const CarouselSlide = require("../models/CarouselSlide")
const { adminAuth } = require("../middleware/auth")

const router = express.Router()

// GET /api/carousel?active=true
router.get("/", async (req, res) => {
  try {
    const filter = {}
    if (req.query.active === "true") filter.active = true
    const slides = await CarouselSlide.find(filter).sort({ sortOrder: 1, createdAt: 1 })
    res.json(slides)
  } catch (error) {
    console.error("Get carousel slides error:", error)
    res.status(500).json({ message: "Server error" })
  }
})

// GET /api/carousel/:id?populate=1
router.get("/:id", async (req, res) => {
  try {
    const populate = req.query.populate === "1"
    let q = CarouselSlide.findById(req.params.id)
    if (populate) q = q.populate("productIds").populate("offers.productIds")
    const slide = await q
    if (!slide) return res.status(404).json({ message: "Slide not found" })
    res.json(slide)
  } catch (error) {
    console.error("Get carousel slide error:", error)
    res.status(500).json({ message: "Server error" })
  }
})

// POST /api/carousel  (admin)
router.post("/", adminAuth, async (req, res) => {
  try {
    const {
      title,
      subtitle,
      description,
      image,
      buttonText,
      buttonVariant,
      productIds = [],
      sortOrder = 0,
      active = true,
      offers = [], // Added offers array
    } = req.body

    const slide = new CarouselSlide({
      title,
      subtitle,
      description,
      image,
      buttonText,
      buttonVariant,
      productIds,
      sortOrder,
      active,
      offers, // Save offers
    })
    const saved = await slide.save()
    res.status(201).json(saved)
  } catch (error) {
    console.error("Create carousel slide error:", error)
    res.status(500).json({ message: "Server error" })
  }
})

// PUT /api/carousel/:id  (admin)
router.put("/:id", adminAuth, async (req, res) => {
  try {
    const updated = await CarouselSlide.findByIdAndUpdate(
      req.params.id,
      {
        title: req.body.title,
        subtitle: req.body.subtitle,
        description: req.body.description,
        image: req.body.image,
        buttonText: req.body.buttonText,
        buttonVariant: req.body.buttonVariant,
        productIds: req.body.productIds || [],
        sortOrder: req.body.sortOrder,
        active: req.body.active,
        offers: req.body.offers || [],
      },
      { new: true },
    )
    if (!updated) return res.status(404).json({ message: "Slide not found" })
    res.json(updated)
  } catch (error) {
    console.error("Update carousel slide error:", error)
    res.status(500).json({ message: "Server error" })
  }
})

// DELETE /api/carousel/:id  (admin)
router.delete("/:id", adminAuth, async (req, res) => {
  try {
    const deleted = await CarouselSlide.findByIdAndDelete(req.params.id)
    if (!deleted) return res.status(404).json({ message: "Slide not found" })
    res.json({ message: "Slide deleted successfully" })
  } catch (error) {
    console.error("Delete carousel slide error:", error)
    res.status(500).json({ message: "Server error" })
  }
})

module.exports = router
