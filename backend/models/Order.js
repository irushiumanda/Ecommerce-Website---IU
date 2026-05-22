const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    items: [{ product: String, quantity: Number }],
    status: { default: "pending", type: String },
    total: { required: true, type: Number },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Order", orderSchema);
