const mongoose = require("mongoose")

const orderItemSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    price: {
      type: Number,
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
    size: {
      type: String,
      default: null,
    },
    image: {
      type: String,
      default: null,
    },
    customFrontImage: {
      type: String,
      default: null,
    },
    customBackImage: {
      type: String,
      default: null,
    },
  },
  { _id: false },
)

const shippingAddressSchema = new mongoose.Schema(
  {
    fullName: String,
    address: String,
    city: String,
    state: String,
    zipCode: String,
    phone: {
      type: String,
      default: null,
    },
    country: {
      type: String,
      default: "IN",
    },
  },
  { _id: false },
)

const orderSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    items: [orderItemSchema],
    totalAmount: {
      type: Number,
      required: true,
    },
    couponCode: {
      type: String,
      default: null,
    },
    discountAmount: {
      type: Number,
      default: 0,
    },
    originalAmount: {
      type: Number,
      default: null,
    },
    shippingAddress: shippingAddressSchema,
    paymentMethod: {
      type: String,
      default: "card",
    },
    orderNotes: {
      type: String,
      default: "",
    },
    status: {
      type: String,
      enum: ["pending", "processing", "shipped", "delivered", "cancelled"],
      default: "pending",
      index: true,
    },
  },
  {
    timestamps: true,
  },
)

module.exports = mongoose.model("Order", orderSchema)
