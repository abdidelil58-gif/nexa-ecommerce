import express from "express";

import { generateProductImage } from "../controllers/imageController.js";

import {
  protect,
  adminOnly
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/generate", protect, adminOnly, generateProductImage);

export default router;
