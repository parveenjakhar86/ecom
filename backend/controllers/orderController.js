const Order = require("../models/Order");
const User = require("../models/User");

// POST /api/admin/orders (Create order)
exports.createOrder = async (req, res) => {
  try {
    const { orderId, userId, items, totalAmount, customerName, customerEmail, shippingAddress } = req.body;

    if (!orderId || !userId || !items || !totalAmount) {
      return res.status(400).json({ msg: "Missing required fields" });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ msg: "User not found" });
    }

    if (user.isBlocked) {
      return res.status(403).json({ msg: "Blocked users cannot place orders" });
    }

    const order = await Order.create({
      orderId,
      userId,
      items,
      totalAmount,
      customerName,
      customerEmail,
      shippingAddress,
      status: "pending"
    });

    res.status(201).json({ msg: "Order created successfully", order });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ msg: "Order ID already exists" });
    }
    res.status(500).json({ msg: "Failed to create order", error: err.message });
  }
};

// GET /api/admin/orders (View all orders)
exports.getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json({ count: orders.length, orders });
  } catch (err) {
    res.status(500).json({ msg: "Failed to fetch orders", error: err.message });
  }
};

// PATCH /api/admin/orders/:id/status (Update order status)
exports.updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ msg: "Status is required" });
    }

    const validStatuses = ["pending", "processing", "shipped", "delivered", "cancelled"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ msg: `Status must be one of: ${validStatuses.join(", ")}` });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!order) {
      return res.status(404).json({ msg: "Order not found" });
    }

    res.json({ msg: "Order status updated", order });
  } catch (err) {
    res.status(500).json({ msg: "Failed to update order", error: err.message });
  }
};
