const express = require("express");

const router = express.Router();

const { protect } = require("../middleware/authMiddleware");

const { authorize } = require("../middleware/roleMiddleware");

const {
  getAdminDashboardStats,
  getEmployeeDashboard,
  getReviewerDashboard,
} = require("../controllers/dashboardController");

router.get("/stats", protect, authorize("Admin"), getAdminDashboardStats);

router.get("/employee", protect, getEmployeeDashboard);

router.get("/reviewer", protect, authorize("Reviewer", "Admin"), getReviewerDashboard);

module.exports = router;