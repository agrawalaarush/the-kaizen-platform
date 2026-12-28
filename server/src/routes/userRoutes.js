const express = require("express");

const {
  getAllUsers,
  updateUserRole,
  updateUserDepartment,
  updateUserStatus,
} = require("../controllers/userController");

const {
  protect
} = require("../middleware/authMiddleware");

const {
  authorize
} = require("../middleware/roleMiddleware");

const {
  blockDemo
} = require("../middleware/demoMiddleware");

const router = express.Router();

router.get(
  "/",
  protect,
  authorize("Admin"),
  getAllUsers
);

router.patch(
  "/:id/role",
  protect,
  authorize("Admin"),
  blockDemo,
  updateUserRole
);

router.patch(
  "/:id/department",
  protect,
  authorize("Admin"),
  blockDemo,
  updateUserDepartment
);

router.patch(
  "/:id/status",
  protect,
  authorize("Admin"),
  blockDemo,
  updateUserStatus
);

module.exports = router;