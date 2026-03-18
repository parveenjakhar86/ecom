const express = require("express");
const router = express.Router();
const { getAllProducts } = require("../controllers/productController");
const userAuthMiddleware = require("../middleware/userAuthMiddleware");

router.get("/", userAuthMiddleware, getAllProducts);

module.exports = router;