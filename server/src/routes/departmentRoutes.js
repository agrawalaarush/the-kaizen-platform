const express = require("express");

const {
  createDepartment,
  getAllDepartments
} = require(
  "../controllers/departmentController"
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
  getAllDepartments
);

router.post(
  "/",
  protect,
  authorize("Admin"),
  blockDemo,
  createDepartment
);

module.exports = router;