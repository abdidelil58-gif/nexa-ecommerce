
import express from "express";

import {
  getProductReviews,
  createReview,
  getMyReviews,
  updateMyReview,
  deleteMyReview,
  getAllReviews,
  deleteReview
} from "../controllers/reviewController.js";

import {
  protect,
  adminOnly
} from "../middleware/authMiddleware.js";

const router = express.Router();

// ADMIN ROUTES
router.get("/admin/all", protect, adminOnly, getAllReviews);
router.delete("/admin/:id", protect, adminOnly, deleteReview);

// CUSTOMER ROUTES
router.get("/my", protect, getMyReviews);
router.post("/", protect, createReview);
router.patch("/my/:id", protect, updateMyReview);
router.delete("/my/:id", protect, deleteMyReview);

// PUBLIC ROUTE
router.get("/:productId", getProductReviews);

export default router;
