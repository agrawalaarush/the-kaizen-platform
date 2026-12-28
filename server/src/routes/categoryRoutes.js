const express = require("express");

const {
  createCategory,
  getAllCategories
} = require(
  "../controllers/categoryController"
);

const {
  protect
} = require(
  "../middleware/authMiddleware"
);

const {
  authorize
} = require(
  "../middleware/roleMiddleware"
);

const {
  blockDemo
} = require("../middleware/demoMiddleware");

const router = express.Router();

router.get(
  "/",
  protect,
  getAllCategories
);

router.post(
  "/",
  protect,
  authorize("Admin"),
  blockDemo,
  createCategory
);

module.exports = router;