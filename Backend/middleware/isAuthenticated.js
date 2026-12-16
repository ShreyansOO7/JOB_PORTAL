import jwt from "jsonwebtoken";
import { User } from "../models/user.model.js";

const authenticateToken = async (req, res, next) => {
  try {
    const token = req.cookies?.token;
    if (!token) {
      return res
        .status(401)
        .json({ message: "Authentication required. No token provided.", success: false });
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (!decoded || !decoded.userId) {
      return res.status(401).json({ message: "Invalid token", success: false });
    }

    const user = await User.findById(decoded.userId).select("_id role isVerified");
    if (!user) {
      return res.status(401).json({ message: "User no longer exists", success: false });
    }

    req.id = user._id.toString();
    req.role = user.role;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired token", success: false });
  }
};

export const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.role || !allowedRoles.includes(req.role)) {
      return res.status(403).json({
        message: "You do not have permission to perform this action.",
        success: false,
      });
    }
    next();
  };
};

export default authenticateToken;
