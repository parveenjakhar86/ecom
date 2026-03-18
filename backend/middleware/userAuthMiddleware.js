const jwt = require("jsonwebtoken");
const User = require("../models/User");

const userAuthMiddleware = async (req, res, next) => {
  try {
    const token = req.header("Authorization");
    if (!token) {
      return res.status(401).json({ msg: "No token, access denied" });
    }

    const cleanToken = token.startsWith("Bearer ")
      ? token.split(" ")[1]
      : token;

    const verified = jwt.verify(cleanToken, process.env.JWT_SECRET);

    if (verified.type !== "user") {
      return res.status(403).json({ msg: "User token required" });
    }

    const user = await User.findById(verified.id).select("-password");
    if (!user) {
      return res.status(401).json({ msg: "User not found" });
    }

    if (user.isBlocked) {
      return res.status(403).json({ msg: "Your account is blocked. Contact support." });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(400).json({ msg: "Invalid token" });
  }
};

module.exports = userAuthMiddleware;