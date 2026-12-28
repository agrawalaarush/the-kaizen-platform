const dashboardService = require("../services/dashboardService");

const getAnalytics = async (req, res) => {
  const stats = await dashboardService.getAdminDashboardStats(req.user);

  res.status(200).json({ success: true, stats });
};

module.exports = {
  getAnalytics,
};
