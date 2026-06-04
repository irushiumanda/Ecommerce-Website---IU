const express = require("express");
const {
  cancelOrder,
  createOrder,
  getOrders,
  updateOrderStatus,
} = require("../controllers/orderController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", authMiddleware, getOrders);
router.post("/", authMiddleware, createOrder);
router.patch("/:id/status", authMiddleware, updateOrderStatus);
router.patch("/:id/cancel", authMiddleware, cancelOrder);

module.exports = router;
