
import express from "express";

import {
  createReport,
  getReports
} from "../controllers/reportController.js";

const router = express.Router();

// Submit a new report
router.post("/", createReport);

// Get all reports
router.get("/", getReports);

export default router;
