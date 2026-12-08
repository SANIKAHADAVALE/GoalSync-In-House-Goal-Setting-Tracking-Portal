const jwt = require("jsonwebtoken");
const User = require("../models/User");

const getJwtSecret = () => {
  return process.env.JWT_SECRET || "goalsync_dev_fallback_secret";
};

/**
 * Verifies the Bearer JWT token and loads the latest user record from MongoDB.
 */
const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const token =
      authHeader && authHeader.startsWith("Bearer ")
        ? authHeader.split(" ")[1]
        : null;

    if (!token) {
      return res.status(401).json({
        message: "Authentication required. No token provided.",
      });
    }

    const decoded = jwt.verify(token, getJwtSecret());
    const userId = decoded.id || decoded.userId;

    if (!userId) {
      return res.status(401).json({
        message: "Invalid token payload.",
      });
    }

    const user = await User.findById(userId).select("-password");
    if (!user) {
      return res.status(401).json({
        message: "User account no longer exists.",
      });
    }

    if (user.isActive === false) {
      return res.status(403).json({
        message: "Account is deactivated. Contact an administrator.",
      });
    }

    req.user = {
      id: user._id.toString(),
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department,
      managerId: user.managerId ? user.managerId.toString() : null,
    };

    next();
  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired authentication token.",
    });
  }
};

/**
 * Role-based access control middleware restricting endpoints to specific roles.
 */
const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        message: "Authentication required.",
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Access denied. Required role: ${allowedRoles.join(" or ")}.`,
      });
    }

    next();
  };
};

authMiddleware.authMiddleware = authMiddleware;
authMiddleware.authorizeRoles = authorizeRoles;
authMiddleware.getJwtSecret = getJwtSecret;

module.exports = authMiddleware;
