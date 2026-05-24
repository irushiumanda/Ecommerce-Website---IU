const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    colors: [
      {
        name: { required: true, type: String },
        sizes: [
          {
            stock: { default: 0, min: 0, type: Number },
            ukSize: { required: true, type: String },
          },
        ],
        stock: { default: 0, min: 0, type: Number },
      },
    ],
    description: { required: true, type: String },
    image: { type: String },
    images: [{ type: String }],
    name: { required: true, type: String },
    price: { required: true, type: Number },
    productCode: { index: true, sparse: true, type: String, unique: true },
    sizeChartImage: { type: String },
    status: {
      default: "Available",
      enum: ["Available", "Unavailable", "Out of Stock"],
      type: String,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Product", productSchema);
