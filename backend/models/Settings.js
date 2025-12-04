const mongoose = require("mongoose")

const settingsSchema = new mongoose.Schema(
  {
    movingText: {
      type: String,
      default: "Welcome to Ree - Your favorite e-commerce store!",
    },
  },
  { timestamps: true },
)

module.exports = mongoose.model("Settings", settingsSchema)
