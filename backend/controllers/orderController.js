const Order = require("../models/Order");

const ORDER_STATUSES = ["pending", "confirmed", "cancelled", "out to deliver", "delivered"];

async function createOrder(req, res) {
  try {
    const { customer, items, paymentMethod, total, user } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "Please select at least one item" });
    }

    if (
      !customer?.name ||
      !customer?.email ||
      !customer?.address ||
      !customer?.city ||
      !customer?.province ||
      !customer?.mobile
    ) {
      return res.status(400).json({ message: "Delivery details are required" });
    }

    if (!["card", "COD"].includes(paymentMethod)) {
      return res.status(400).json({ message: "Please select a valid payment method" });
    }

    const order = await Order.create({
      customer,
      items,
      paymentMethod,
      total: Number(total),
      user,
    });

    res.status(201).json(order);
  } catch (error) {
    console.error("Order creation failed", error);
    res.status(500).json({ message: "Order could not be placed" });
  }
}

async function getOrders(req, res) {
  const query = req.query.user ? { user: req.query.user } : {};
  const orders = await Order.find(query).sort({ createdAt: -1 });
  res.json(orders);
}

async function updateOrderStatus(req, res) {
  try {
    const { status } = req.body;

    if (!ORDER_STATUSES.includes(status)) {
      return res.status(400).json({ message: "Please select a valid order status" });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    res.json(order);
  } catch (error) {
    console.error("Order status update failed", error);
    res.status(500).json({ message: "Order status could not be updated" });
  }
}

async function cancelOrder(req, res) {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    if (req.body.user && String(order.user) !== String(req.body.user)) {
      return res.status(403).json({ message: "You cannot cancel this order" });
    }

    if (order.status !== "pending") {
      return res.status(400).json({ message: "Only pending orders can be cancelled" });
    }

    order.status = "cancelled";
    await order.save();

    res.json(order);
  } catch (error) {
    console.error("Order cancellation failed", error);
    res.status(500).json({ message: "Order could not be cancelled" });
  }
}

module.exports = { cancelOrder, createOrder, getOrders, updateOrderStatus };
