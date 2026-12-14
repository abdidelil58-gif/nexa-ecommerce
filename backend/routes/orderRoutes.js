
import express from "express";

import {
  createOrder,
  getMyOrders,
  getAllOrders,
  getOrderById,
  getMyOrderById,
  updateOrderStatus,
  deleteOrder
} from "../controllers/orderController.js";

import {
  protect,
  adminOnly
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Customer and admin must be authenticated
router.post("/", protect, createOrder);
router.get("/my-orders", protect, getMyOrders);
// Only administrators can manage all orders
router.get("/", protect, adminOnly, getAllOrders);
router.get("/:id", protect, adminOnly, getOrderById);
router.patch("/:id/status", protect, adminOnly, updateOrderStatus);
router.delete("/:id", protect, adminOnly, deleteOrder);
router.get("/my-orders/:id", protect, getMyOrderById);

export default router;
