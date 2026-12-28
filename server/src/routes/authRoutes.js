const express = require("express");

const {
  register,
  login,
  demoLogin,
  demoStats,
  getMe
} = require("../controllers/authController");

const {
  protect
} = require("../middleware/authMiddleware");

const rateLimit = require("../middleware/rateLimit");

const router = express.Router();

router.post("/register", rateLimit("register", 10), register);
router.post("/login", rateLimit("login", 20), login);
router.post("/demo", rateLimit("demo", 40), demoLogin);
router.get("/demo/stats", demoStats);

// Protected Route
router.get("/me", protect, getMe);

module.exports = router;