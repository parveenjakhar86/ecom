const mongoose = require("mongoose");
const dotenv = require("dotenv");
const Order = require("../models/Order");

dotenv.config();

const sampleOrders = [
  {
    orderId: "ORD001",
    userId: "507f1f77bcf86cd799439011",
    items: [
      { productName: "Laptop", quantity: 1, price: 80000 }
    ],
    totalAmount: 80000,
    status: "pending",
    customerName: "Rahul Sharma",
    customerEmail: "rahul@example.com",
    shippingAddress: "123 Main St, Delhi"
  },
  {
    orderId: "ORD002",
    userId: "507f1f77bcf86cd799439012",
    items: [
      { productName: "Phone", quantity: 1, price: 50000 },
      { productName: "Case", quantity: 2, price: 500 }
    ],
    totalAmount: 51000,
    status: "processing",
    customerName: "Neha Patel",
    customerEmail: "neha@example.com",
    shippingAddress: "456 Park Ave, Mumbai"
  },
  {
    orderId: "ORD003",
    userId: "507f1f77bcf86cd799439013",
    items: [
      { productName: "Headphones", quantity: 1, price: 5000 }
    ],
    totalAmount: 5000,
    status: "shipped",
    customerName: "Amit Verma",
    customerEmail: "amit@example.com",
    shippingAddress: "789 Oak Lane, Bangalore"
  },
  {
    orderId: "ORD004",
    userId: "507f1f77bcf86cd799439014",
    items: [
      { productName: "Monitor", quantity: 1, price: 15000 },
      { productName: "Keyboard", quantity: 1, price: 3000 }
    ],
    totalAmount: 18000,
    status: "delivered",
    customerName: "Priya Singh",
    customerEmail: "priya@example.com",
    shippingAddress: "321 Elm St, Pune"
  },
  {
    orderId: "ORD005",
    userId: "507f1f77bcf86cd799439015",
    items: [
      { productName: "USB Cable", quantity: 5, price: 200 }
    ],
    totalAmount: 1000,
    status: "cancelled",
    customerName: "Karan Mehta",
    customerEmail: "karan@example.com",
    shippingAddress: "654 Pine Rd, Hyderabad"
  }
];

const run = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing in .env");
    }

    await mongoose.connect(process.env.MONGO_URI);

    for (const order of sampleOrders) {
      await Order.updateOne(
        { orderId: order.orderId },
        { $set: order },
        { upsert: true }
      );
    }

    const total = await Order.countDocuments();
    console.log(`Seed complete. Total orders in collection: ${total}`);
  } catch (error) {
    console.error("Seed failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

run();
