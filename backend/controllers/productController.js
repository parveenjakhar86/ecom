const Product = require("../models/Product");

const defaultProducts = [
  {
    name: "Gaming Laptop Pro 15",
    description: "High performance laptop for creators and gamers.",
    price: 129999,
    stock: 12,
    category: "Electronics",
    imageUrl: "https://images.unsplash.com/photo-1517336714739-489689fd1ca8?w=1200"
  },
  {
    name: "Wireless Noise-Canceling Headphones",
    description: "Over-ear headphones with premium ANC and long battery life.",
    price: 14999,
    stock: 48,
    category: "Audio",
    imageUrl: "https://images.unsplash.com/photo-1583394838336-acd977736f90?w=1200"
  },
  {
    name: "4K Smart Monitor 27",
    description: "Crisp UHD display ideal for work and entertainment.",
    price: 28999,
    stock: 20,
    category: "Accessories",
    imageUrl: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=1200"
  },
  {
    name: "Mechanical Keyboard RGB",
    description: "Tactile mechanical keys with customizable RGB lighting.",
    price: 5499,
    stock: 75,
    category: "Accessories",
    imageUrl: "https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?w=1200"
  },
  {
    name: "Smartphone X12",
    description: "Flagship smartphone with pro camera and OLED display.",
    price: 69999,
    stock: 30,
    category: "Mobiles",
    imageUrl: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=1200"
  }
];

// GET /api/user/products
exports.getAllProducts = async (req, res) => {
  try {
    const existingCount = await Product.countDocuments();

    if (existingCount === 0) {
      await Product.insertMany(defaultProducts);
    }

    const products = await Product.find().sort({ createdAt: -1 });
    res.json({ count: products.length, products });
  } catch (err) {
    res.status(500).json({ msg: "Failed to fetch products", error: err.message });
  }
};