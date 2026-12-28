const userService = require("../services/userService");
const httpError = require("../utils/httpError");

const isSelf = (req) => req.user._id.toString() === req.params.id;

const sendUser = (res, message, user) => {
  if (!user) {
    throw httpError(404, "User not found");
  }

  res.status(200).json({ success: true, message, user });
};

const getAllUsers = async (req, res) => {
  const users = await userService.getAllUsers(req.user);

  res.status(200).json({ success: true, count: users.length, users });
};

const updateUserRole = async (req, res) => {
  const { role } = req.body;

  if (!["Employee", "Reviewer", "Admin"].includes(role)) {
    throw httpError(400, "Invalid role");
  }

  if (isSelf(req) && role !== "Admin") {
    throw httpError(400, "You cannot remove your own Admin role");
  }

  const user = await userService.updateUserRole(req.params.id, role);

  sendUser(res, "Role updated successfully", user);
};

const updateUserDepartment = async (req, res) => {
  const { department } = req.body;

  if (typeof department !== "string" || !department) {
    throw httpError(400, "Department is required");
  }

  const user = await userService.updateUserDepartment(
    req.params.id,
    department
  );

  sendUser(res, "Department updated successfully", user);
};

const updateUserStatus = async (req, res) => {
  const { isActive } = req.body;

  if (typeof isActive !== "boolean") {
    throw httpError(400, "isActive must be true or false");
  }

  if (isSelf(req) && !isActive) {
    throw httpError(400, "You cannot deactivate your own account");
  }

  const user = await userService.updateUserStatus(req.params.id, isActive);

  sendUser(res, "User status updated successfully", user);
};

module.exports = {
  getAllUsers,
  updateUserRole,
  updateUserDepartment,
  updateUserStatus,
};
