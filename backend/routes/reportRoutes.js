
import express from "express";

import {
  createReport,
  getReports,
  updateReportStatus,
  getDashboardStats,
  getMyReports
} from "../controllers/reportController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

// Dashboard statistics: Officers and Admins only
router.get(
  "/stats",
  protect,
  authorizeRoles("Officer", "Admin"),
  getDashboardStats
);

// Create report with optional image upload
router.post(
  "/",
  protect,
  authorizeRoles("Citizen"),
  upload.single("image"),
  createReport
);

// View reports: Logged-in users
router.get(
  "/",
  protect,
  authorizeRoles("Citizen", "Officer", "Admin"),
  getReports
);

// Update report status: Officers and Admins only
router.put(
  "/:id/status",
  protect,
  authorizeRoles("Officer", "Admin"),
  updateReportStatus
);

// Get logged-in citizen's own reports
router.get(
  "/my-reports",
  protect,
  authorizeRoles("Citizen"),
  getMyReports
);

export default router;
