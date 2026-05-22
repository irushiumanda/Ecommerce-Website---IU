const Order = require("../models/Order");

async function createOrder(req, res) {
  const order = await Order.create(req.body);
  res.status(201).json(order);
}

async function getOrders(req, res) {
  const orders = await Order.find();
  res.json(orders);
}

module.exports = { createOrder, getOrders };
