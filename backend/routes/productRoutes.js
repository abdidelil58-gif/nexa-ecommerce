
import express from "express";

import {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  adjustProductStock,
  getStockMovements,
  deleteProduct,
  getInventoryAlerts
} from "../controllers/productController.js";

import {
  protect,
  adminOnly
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", getProducts);

router.get(
  "/inventory/alerts",
  protect,
  adminOnly,
  getInventoryAlerts
);

router.get(
  "/inventory/history",
  protect,
  adminOnly,
  getStockMovements
);

router.get("/:id", getProductById);

router.post("/", protect, adminOnly, createProduct);

router.patch("/:id/stock", protect, adminOnly, adjustProductStock);

router.put("/:id", protect, adminOnly, updateProduct);

router.delete("/:id", protect, adminOnly, deleteProduct);

export default router;
