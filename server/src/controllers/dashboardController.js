const dashboardService = require("../services/dashboardService");

const getAdminDashboardStats = async (req, res) => {
  const stats = await dashboardService.getAdminDashboardStats(req.user);

  res.status(200).json({ success: true, stats });
};

const getEmployeeDashboard = async (req, res) => {
  const dashboard = await dashboardService.getEmployeeDashboard(req.user._id);

  res.status(200).json({ success: true, dashboard });
};

const getReviewerDashboard = async (req, res) => {
  const dashboard = await dashboardService.getReviewerDashboard(req.user);

  res.status(200).json({ success: true, dashboard });
};

module.exports = {
  getAdminDashboardStats,
  getEmployeeDashboard,
  getReviewerDashboard,
};
