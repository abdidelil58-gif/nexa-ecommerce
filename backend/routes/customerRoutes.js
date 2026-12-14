import express from "express";

import {
  getCustomers,
  getCustomerDetails,
  updateCustomerStatus,
   updateCustomer
} from "../controllers/customerController.js";

import {
  protect,
  adminOnly
} from "../middleware/authMiddleware.js";
import {
  updateMyProfile,
  changeMyPassword
} from "../controllers/customerController.js";

const router = express.Router();
router.put("/me/profile", protect, updateMyProfile);
router.put("/me/password", protect, changeMyPassword);

router.get("/", protect, adminOnly, getCustomers);

router.get("/:id", protect, adminOnly, getCustomerDetails);

router.patch("/:id/status", protect, adminOnly, updateCustomerStatus);
router.put("/:id", protect, adminOnly, updateCustomer);

export default router;