const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const {
  getAllUsers,
  blockUser,
  unblockUser,
  deleteUser
} = require("../controllers/adminController");

// Protected route
router.get("/dashboard", authMiddleware, (req, res) => {
  res.json({
    msg: "Welcome Admin",
    adminId: req.admin.id
  });
});

router.get("/users", authMiddleware, getAllUsers);
router.patch("/users/:id/block", authMiddleware, blockUser);
router.patch("/users/:id/unblock", authMiddleware, unblockUser);
router.delete("/users/:id", authMiddleware, deleteUser);

module.exports = router;