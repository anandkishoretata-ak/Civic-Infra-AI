
import express from "express";

import {
  createReport,
  getReports,
  updateReportStatus,
  getDashboardStats
} from "../controllers/reportController.js";

const router = express.Router();

// Dashboard statistics
router.get("/stats", getDashboardStats);

// Create report
router.post("/", createReport);

// Get all reports
router.get("/", getReports);

// Update report status
router.put("/:id/status", updateReportStatus);

export default router;
