const jwt = require("jsonwebtoken");
const Admin = require("../models/Admin");

const authMiddleware = (req, res, next) => {
  try {
    const token = req.header("Authorization");

    if (!token) {
      return res.status(401).json({ msg: "No token, access denied" });
    }

    // Remove "Bearer "
    const cleanToken = token.startsWith("Bearer ")
      ? token.split(" ")[1]
      : token;

    const verified = jwt.verify(cleanToken, process.env.JWT_SECRET);

    Admin.findById(verified.id)
      .select("-password")
      .then((admin) => {
        if (!admin) {
          return res.status(401).json({ msg: "Admin not found" });
        }

        if (admin.role !== "admin") {
          return res.status(403).json({ msg: "Admin access only" });
        }

        req.admin = {
          id: admin._id,
          name: admin.name,
          email: admin.email,
          role: admin.role
        };

        next();
      })
      .catch(() => {
        res.status(500).json({ msg: "Server error while validating admin" });
      });

  } catch (err) {
    res.status(400).json({ msg: "Invalid token" });
  }
};

module.exports = authMiddleware;