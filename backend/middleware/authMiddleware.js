
import jwt from "jsonwebtoken";
import Customer from "../models/Customer.js";

export const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authentication required"
      });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const customer = await Customer.findById(decoded.id);

    if (!customer) {
      return res.status(401).json({
        success: false,
        message: "Account not found"
      });
    }
    if (customer.isActive === false) {
  return res.status(403).json({
    success: false,
    message: "Your account is inactive. Please contact the administrator."
  });
}

    req.customer = customer;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token"
    });
  }
};

export const adminOnly = (req, res, next) => {
  if (!req.customer || req.customer.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Administrator access required"
    });
  }

  next();
};