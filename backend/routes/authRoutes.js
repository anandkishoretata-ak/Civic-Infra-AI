
import express from "express";

import {
  registerUser,
  loginUser
} from "../controllers/authController.js";

import { protect } from "../middleware/authMiddleware.js";

import {
  authorizeRoles
} from "../middleware/roleMiddleware.js";

const router = express.Router();

// Registration
router.post("/register", registerUser);

// Login
router.post("/login", loginUser);

// Get logged-in user
router.get("/me", protect, (req, res) => {
  res.status(200).json({
    success: true,
    user: req.user
  });
});

// Citizen-only test route
router.get(
  "/citizen-check",
  protect,
  authorizeRoles("Citizen"),
  (req, res) => {
    res.status(200).json({
      success: true,
      message: "Citizen access granted",
      role: req.user.role
    });
  }
);

// Admin-only test route
router.get(
  "/admin-check",
  protect,
  authorizeRoles("Admin"),
  (req, res) => {
    res.status(200).json({
      success: true,
      message: "Admin access granted",
      role: req.user.role
    });
  }
);

export default router;
