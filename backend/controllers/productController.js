const Product = require("../models/Product");

async function getProducts(req, res) {
  const products = await Product.find();
  res.json(products);
}

async function getProductById(req, res) {
  const product = await Product.findById(req.params.id);
  if (!product) {
    return res.status(404).json({ message: "Product not found" });
  }
  return res.json(product);
}

module.exports = { getProductById, getProducts };
