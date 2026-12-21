
import express from "express";

import {
  createReport,
  getReports,
  updateReportStatus,
  getDashboardStats
} from "../controllers/reportController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";

const router = express.Router();

// Dashboard statistics: Officers and Admins only
router.get(
  "/stats",
  protect,
  authorizeRoles("Officer", "Admin"),
  getDashboardStats
);

// Create report: Logged-in Citizens only
router.post(
  "/",
  protect,
  authorizeRoles("Citizen"),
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

export default router;
