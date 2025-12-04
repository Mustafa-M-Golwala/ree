const mongoose = require("mongoose")

const CarouselSlideSchema = new mongoose.Schema(
  {
    title: { type: String },
    subtitle: { type: String },
    description: { type: String },
    image: { type: String, required: true },
    buttonText: { type: String, default: "Shop Collection" },
    buttonVariant: { type: String, enum: ["primary", "secondary"], default: "primary" },
    sortOrder: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
    offers: [
      {
        title: { type: String, required: true }, // e.g., "Buy 3 Get 2 Free"
        description: { type: String }, // e.g., "On selected items"
        type: { type: String, enum: ["bogo", "bundle", "discount"], default: "discount" },
        // For BOGO offers
        buyQuantity: { type: Number }, // e.g., 3 (buy 3)
        getQuantity: { type: Number }, // e.g., 2 (get 2 free)
        // For Bundle offers
        bundleQuantity: { type: Number }, // e.g., 3 (3 shirts)
        bundlePrice: { type: Number }, // e.g., 999
        // For Discount offers
        discountPercentage: { type: Number }, // e.g., 20 (20% off)
        discountAmount: { type: Number }, // e.g., 500 (flat 500 off)
        productIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "Product" }], // Products this offer applies to
        active: { type: Boolean, default: true },
      },
    ],
  },
  { timestamps: true },
)

module.exports = mongoose.model("CarouselSlide", CarouselSlideSchema)
