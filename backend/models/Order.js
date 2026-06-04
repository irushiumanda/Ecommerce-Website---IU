const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    customer: {
      address: { default: "", type: String },
      city: { default: "", type: String },
      email: { default: "", type: String },
      mobile: { default: "", type: String },
      name: { default: "", type: String },
      province: { default: "", type: String },
    },
    items: [
      {
        colorName: String,
        price: Number,
        product: String,
        productId: String,
        quantity: Number,
        ukSize: String,
      },
    ],
    paymentMethod: { default: "COD", enum: ["card", "COD"], type: String },
    status: {
      default: "pending",
      enum: ["pending", "confirmed", "cancelled", "out to deliver", "delivered"],
      type: String,
    },
    total: { required: true, type: Number },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Order", orderSchema);
