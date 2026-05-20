const jwt = require("jsonwebtoken");
const LibraryAttendant = require("../models/LibraryAttendant");

const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    try {
      token = req.headers.authorization.split(" ")[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.attendant = await LibraryAttendant.findById(decoded.id).select("-password");

      if (!req.attendant) {
        return res.status(401).json({ success: false, message: "Not authorized, attendant not found" });
      }

      next();
    } catch (error) {
      return res.status(401).json({ success: false, message: "Not authorized, token failed" });
    }
  }

  if (!token) {
    return res.status(401).json({ success: false, message: "Not authorized, no token provided" });
  }
};

const adminOnly = (req, res, next) => {
  if (req.attendant && req.attendant.role === "admin") {
    next();
  } else {
    return res
      .status(403)
      .json({ success: false, message: "Access denied, admins only" });
  }
};

module.exports = { protect, adminOnly };
