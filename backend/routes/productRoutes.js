const express = require("express");
const {
  createProduct,
  getProductById,
  getProducts,
  updateProduct,
} = require("../controllers/productController");

const router = express.Router();

router.get("/", getProducts);
router.post("/", createProduct);
router.get("/:id", getProductById);
router.put("/:id", updateProduct);

module.exports = router;
