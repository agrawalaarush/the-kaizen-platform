const departmentService = require("../services/departmentService");

const createDepartment = async (req, res) => {
  const { name, description } = req.body;
  const department = await departmentService.createDepartment({ name, description });

  res.status(201).json({ success: true, department });
};

const getAllDepartments = async (req, res) => {
  const departments = await departmentService.getAllDepartments();

  res.status(200).json({
    success: true,
    count: departments.length,
    departments,
  });
};

module.exports = {
  createDepartment,
  getAllDepartments,
};
